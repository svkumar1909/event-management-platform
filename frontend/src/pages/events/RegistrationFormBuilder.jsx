
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Plus,
  Trash2,
  Eye,
  Save,
  GripVertical,
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../services/api'

const fieldTypes = [
  { label: 'Short Text', value: 'text' },
  { label: 'Long Text', value: 'textarea' },
  { label: 'Email', value: 'email' },
  { label: 'Phone', value: 'phone' },
  { label: 'Number', value: 'number' },
  { label: 'Dropdown', value: 'dropdown' },
  { label: 'Radio Buttons', value: 'radio' },
  { label: 'Checkbox', value: 'checkbox' },
  { label: 'Date', value: 'date' },
]

const defaultFields = [
  {
    id: 'default-name',
    label: 'Full Name',
    type: 'text',
    required: true,
    options: [],
  },
  {
    id: 'default-email',
    label: 'Email Address',
    type: 'email',
    required: true,
    options: [],
  },
  {
    id: 'default-phone',
    label: 'Phone Number',
    type: 'phone',
    required: true,
    options: [],
  },
]

const RegistrationFormBuilder = () => {
  const { eventId } = useParams()

  const [formTitle, setFormTitle] = useState(
    'Event Registration Form'
  )

  const [formDescription, setFormDescription] = useState(
    'Please complete the form below to register for this event.'
  )

  const [fields, setFields] = useState(defaultFields)
  const [showPreview, setShowPreview] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Load saved registration form
  useEffect(() => {
    const loadRegistrationForm = async () => {
      if (!eventId) {
        toast.error('Event ID is missing.')
        setLoading(false)
        return
      }

      try {
        const response = await api.get(
          `/registration-forms/${eventId}`
        )

        const savedForm = response.data.registrationForm

        if (savedForm) {
          setFormTitle(
            savedForm.title || 'Event Registration Form'
          )

          setFormDescription(savedForm.description || '')

          const savedFields = (savedForm.fields || [])
            .map((field, index) => ({
              id:
                field.fieldId ||
                field._id ||
                `saved-field-${index}`,
              label: field.label || '',
              type: field.type || 'text',
              required: Boolean(field.isRequired),
              options: field.options || [],
            }))
            .sort((a, b) => {
              const first = savedForm.fields.find(
                (field) =>
                  (field.fieldId || field._id) === a.id
              )

              const second = savedForm.fields.find(
                (field) =>
                  (field.fieldId || field._id) === b.id
              )

              return (first?.order || 0) - (second?.order || 0)
            })

          setFields(savedFields)
        }
      } catch (error) {
        console.error('Load registration form:', error)
        toast.error(
          error.response?.data?.message ||
          'Unable to load registration form.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadRegistrationForm()
  }, [eventId])

  // Add a new field
  const addField = () => {
    setFields((previous) => [
      ...previous,
      {
        id: `field-${Date.now()}-${previous.length}`,
        label: 'New Question',
        type: 'text',
        required: false,
        options: [],
      },
    ])

    toast.success('New field added.')
  }

  // Remove field
  const removeField = (id) => {
    setFields((previous) =>
      previous.filter((field) => field.id !== id)
    )
  }

  // Update field properties
  const updateField = (id, property, value) => {
    setFields((previous) =>
      previous.map((field) => {
        if (field.id !== id) return field

        const updatedField = {
          ...field,
          [property]: value,
        }

        if (
          property === 'type' &&
          !['dropdown', 'radio', 'checkbox'].includes(value)
        ) {
          updatedField.options = []
        }

        if (
          property === 'type' &&
          ['dropdown', 'radio', 'checkbox'].includes(value) &&
          updatedField.options.length === 0
        ) {
          updatedField.options = ['Option 1', 'Option 2']
        }

        return updatedField
      })
    )
  }

  // Update dropdown/radio/checkbox options
  const updateOptions = (id, value) => {
    const options = value
      .split('\n')
      .map((option) => option.trim())
      .filter(Boolean)

    updateField(id, 'options', options)
  }

  // Reorder fields
  const moveField = (index, direction) => {
    const newIndex = index + direction

    if (newIndex < 0 || newIndex >= fields.length) return

    const updatedFields = [...fields]
    const [movedField] = updatedFields.splice(index, 1)

    updatedFields.splice(newIndex, 0, movedField)

    setFields(updatedFields)
  }

  // Save form to MongoDB through backend API
  const handleSave = async () => {
    if (!eventId) {
      toast.error('Event ID is missing.')
      return
    }

    if (!formTitle.trim()) {
      toast.error('Please enter a form title.')
      return
    }

    if (fields.length === 0) {
      toast.error('Add at least one registration field.')
      return
    }

    if (fields.length > 50) {
      toast.error('Maximum 50 fields are allowed.')
      return
    }

    const hasEmptyLabel = fields.some(
      (field) => !field.label.trim()
    )

    if (hasEmptyLabel) {
      toast.error('Every field must have a label.')
      return
    }

    const hasInvalidOptions = fields.some(
      (field) =>
        ['dropdown', 'radio', 'checkbox'].includes(field.type) &&
        field.options.length === 0
    )

    if (hasInvalidOptions) {
      toast.error('Add at least one option to every choice field.')
      return
    }

    const normalizedNames = fields.map((field) =>
      field.label.trim().toLowerCase()
    )

    if (new Set(normalizedNames).size !== normalizedNames.length) {
      toast.error('Please use unique field labels.')
      return
    }

    const formConfiguration = {
      title: formTitle.trim(),
      description: formDescription.trim(),
      fields: fields.map((field, index) => ({
        fieldId: String(field.id),
        label: field.label.trim(),
        name: field.label
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '_')
          .replace(/^_+|_+$/g, ''),
        type: field.type,
        placeholder: `Enter ${field.label.toLowerCase()}`,
        options: field.options,
        isRequired: field.required,
        order: index,
        isActive: true,
      })),
    }

    try {
      setSaving(true)

      const response = await api.put(
        `/registration-forms/${eventId}`,
        formConfiguration
      )

      if (response.data.success) {
        toast.success(
          response.data.message ||
          'Registration form saved successfully.'
        )
      }
    } catch (error) {
      console.error('Save registration form:', error)

      toast.error(
        error.response?.data?.message ||
        'Failed to save registration form.'
      )
    } finally {
      setSaving(false)
    }
  }

  // Render form fields in preview
  const renderField = (field) => {
    const commonProps = {
      name: `field-${field.id}`,
      required: field.required,
      className:
        'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500',
    }

    switch (field.type) {
      case 'textarea':
        return (
          <textarea
            {...commonProps}
            rows={3}
            placeholder={`Enter ${field.label.toLowerCase()}`}
          />
        )

      case 'dropdown':
        return (
          <select {...commonProps} defaultValue="">
            <option value="" disabled>
              Select an option
            </option>

            {field.options.map((option, index) => (
              <option key={`${field.id}-${index}`} value={option}>
                {option}
              </option>
            ))}
          </select>
        )

      case 'radio':
        return (
          <div className="space-y-3">
            {field.options.map((option, index) => (
              <label
                key={`${field.id}-${index}`}
                className="flex items-center gap-3 text-sm text-slate-700"
              >
                <input
                  type="radio"
                  name={`field-${field.id}`}
                  value={option}
                  required={field.required && index === 0}
                  className="accent-violet-600"
                />
                {option}
              </label>
            ))}
          </div>
        )

      case 'checkbox':
        return (
          <div className="space-y-3">
            {field.options.map((option, index) => (
              <label
                key={`${field.id}-${index}`}
                className="flex items-center gap-3 text-sm text-slate-700"
              >
                <input
                  type="checkbox"
                  name={`field-${field.id}`}
                  value={option}
                  className="accent-violet-600"
                />
                {option}
              </label>
            ))}
          </div>
        )

      default:
        return (
          <input
            {...commonProps}
            type={field.type === 'phone' ? 'tel' : field.type}
            placeholder={`Enter ${field.label.toLowerCase()}`}
          />
        )
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <span className="loading loading-spinner loading-lg text-violet-600" />
          <p className="mt-3 text-sm text-slate-500">
            Loading registration form...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Header */}
      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 sm:px-8">
        <div className="flex items-center gap-3">
          <Link
            to="/events"
            className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
            aria-label="Back to events"
          >
            <ArrowLeft size={20} />
          </Link>

          <div>
            <h1 className="font-bold text-slate-900">
              Registration Form Builder
            </h1>
            <p className="text-xs text-slate-500">
              Create custom participant registration forms
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowPreview(!showPreview)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Eye size={17} />
            {showPreview ? 'Edit Form' : 'Preview Form'}
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save size={17} />
            {saving ? 'Saving...' : 'Save Form'}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl p-5 sm:p-8">

        {!showPreview ? (
          <div className="grid gap-7 lg:grid-cols-[1fr_1.2fr]">

            {/* Form Editor */}
            <section className="space-y-6">

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-5 text-lg font-bold text-slate-900">
                  Form Details
                </h2>

                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Form Title
                    </label>

                    <input
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      maxLength={120}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Form Description
                    </label>

                    <textarea
                      value={formDescription}
                      onChange={(e) =>
                        setFormDescription(e.target.value)
                      }
                      rows={3}
                      maxLength={500}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Form Fields
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Configure the questions participants must answer.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={addField}
                    className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-violet-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
                  >
                    <Plus size={17} />
                    Add Field
                  </button>
                </div>

                <div className="space-y-5">
                  {fields.map((field, index) => (
                    <div
                      key={field.id}
                      className="rounded-xl border border-slate-200 p-4"
                    >
                      <div className="mb-4 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <GripVertical
                            size={18}
                            className="text-slate-400"
                          />

                          <span className="text-sm font-bold text-slate-700">
                            Field {index + 1}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => moveField(index, -1)}
                            disabled={index === 0}
                            className="rounded-lg border border-slate-200 px-2 py-1 text-xs disabled:opacity-30"
                          >
                            ↑
                          </button>

                          <button
                            type="button"
                            onClick={() => moveField(index, 1)}
                            disabled={index === fields.length - 1}
                            className="rounded-lg border border-slate-200 px-2 py-1 text-xs disabled:opacity-30"
                          >
                            ↓
                          </button>

                          <button
                            type="button"
                            onClick={() => removeField(field.id)}
                            aria-label={`Remove field ${index + 1}`}
                            className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label className="mb-2 block text-xs font-semibold text-slate-600">
                            Field Label
                          </label>

                          <input
                            value={field.label}
                            onChange={(e) =>
                              updateField(
                                field.id,
                                'label',
                                e.target.value
                              )
                            }
                            maxLength={150}
                            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-xs font-semibold text-slate-600">
                            Field Type
                          </label>

                          <select
                            value={field.type}
                            onChange={(e) =>
                              updateField(
                                field.id,
                                'type',
                                e.target.value
                              )
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                          >
                            {fieldTypes.map((type) => (
                              <option
                                key={type.value}
                                value={type.value}
                              >
                                {type.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        {['dropdown', 'radio', 'checkbox'].includes(
                          field.type
                        ) && (
                          <div>
                            <label className="mb-2 block text-xs font-semibold text-slate-600">
                              Options (one per line)
                            </label>

                            <textarea
                              value={field.options.join('\n')}
                              onChange={(e) =>
                                updateOptions(
                                  field.id,
                                  e.target.value
                                )
                              }
                              rows={3}
                              placeholder={'Option 1\nOption 2\nOption 3'}
                              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                            />
                          </div>
                        )}

                        <label className="flex items-center gap-3 text-sm text-slate-700">
                          <input
                            type="checkbox"
                            checked={field.required}
                            onChange={(e) =>
                              updateField(
                                field.id,
                                'required',
                                e.target.checked
                              )
                            }
                            className="h-4 w-4 accent-violet-600"
                          />
                          Required field
                        </label>
                      </div>
                    </div>
                  ))}

                  {fields.length === 0 && (
                    <div className="rounded-xl bg-slate-50 py-10 text-center">
                      <p className="text-sm text-slate-500">
                        No fields added. Click Add Field to get started.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Live Preview */}
            <section className="lg:sticky lg:top-28 lg:self-start">
              <h2 className="mb-3 font-bold text-slate-800">
                Live Form Preview
              </h2>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <h2 className="text-2xl font-bold text-slate-900">
                  {formTitle || 'Untitled Form'}
                </h2>

                <p className="mb-7 mt-2 text-sm leading-6 text-slate-500">
                  {formDescription}
                </p>

                <div className="space-y-6">
                  {fields.map((field) => (
                    <div key={field.id}>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        {field.label || 'Untitled Question'}

                        {field.required && (
                          <span className="ml-1 text-red-500">*</span>
                        )}
                      </label>

                      {renderField(field)}
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  disabled
                  className="mt-8 w-full rounded-xl bg-violet-600 py-3 text-sm font-semibold text-white opacity-70"
                >
                  Submit Registration (Preview)
                </button>
              </div>
            </section>
          </div>
        ) : (
          <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
            <h2 className="text-2xl font-bold text-slate-900">
              {formTitle || 'Untitled Form'}
            </h2>

            <p className="mb-8 mt-2 text-sm text-slate-500">
              {formDescription}
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                toast.info(
                  'This is a preview. Registration submission will be enabled later.'
                )
              }}
              className="space-y-6"
            >
              {fields.map((field) => (
                <div key={field.id}>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    {field.label || 'Untitled Question'}

                    {field.required && (
                      <span className="ml-1 text-red-500">*</span>
                    )}
                  </label>

                  {renderField(field)}
                </div>
              ))}

              <button
                type="submit"
                className="w-full rounded-xl bg-violet-600 py-3 font-semibold text-white hover:bg-violet-700"
              >
                Submit Preview
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  )
}

export default RegistrationFormBuilder
