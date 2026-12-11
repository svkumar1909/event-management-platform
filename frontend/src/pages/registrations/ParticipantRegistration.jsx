
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Ticket,
  User,
} from 'lucide-react'
import toast from 'react-hot-toast'

const ParticipantRegistration = () => {
  const { slug } = useParams()

  // Temporary example configuration.
  // This will be replaced by the published event's form and ticket data.
  const [fields] = useState([
    { id: 1, label: 'Full Name', type: 'text', required: true },
    { id: 2, label: 'Email Address', type: 'email', required: true },
    { id: 3, label: 'Phone Number', type: 'tel', required: true },
  ])

  const [formData, setFormData] = useState({})
  const [ticketType, setTicketType] = useState('')
  const [showSuccess, setShowSuccess] = useState(false)

  const updateValue = (id, value) => {
    setFormData((previous) => ({
      ...previous,
      [id]: value,
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!ticketType) {
      toast.error('Please select a ticket category.')
      return
    }

    for (const field of fields) {
      const value = formData[field.id]

      if (field.required && !String(value || '').trim()) {
        toast.error(`Please enter ${field.label}.`)
        return
      }

      if (
        field.type === 'email' &&
        value &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
      ) {
        toast.error('Please enter a valid email address.')
        return
      }
    }

    // Backend API will create the actual participant registration.
    console.log('Registration submission:', {
      eventSlug: slug,
      ticketType,
      responses: formData,
    })

    toast.success('Form validated. Backend registration is not connected yet.')
  }

  const renderInput = (field) => {
    const commonProps = {
      id: `field-${field.id}`,
      name: `field-${field.id}`,
      required: field.required,
      value: formData[field.id] || '',
      onChange: (e) => updateValue(field.id, e.target.value),
      className:
        'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100',
    }

    if (field.type === 'textarea') {
      return (
        <textarea
          {...commonProps}
          rows={4}
          placeholder={`Enter ${field.label.toLowerCase()}`}
        />
      )
    }

    return (
      <input
        {...commonProps}
        type={field.type}
        placeholder={`Enter ${field.label.toLowerCase()}`}
      />
    )
  }

  if (showSuccess) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-5">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <CheckCircle2 size={34} className="text-green-600" />
          </div>

          <h1 className="mt-5 text-2xl font-bold text-slate-900">
            Registration Form Completed
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            Your form passed the local validation check. A real registration
            confirmation will be available after backend integration.
          </p>

          <button
            type="button"
            onClick={() => setShowSuccess(false)}
            className="mt-7 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white hover:bg-violet-700"
          >
            Back to Form
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Header */}
      <header className="border-b border-slate-200 bg-white px-5 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link to="/" className="text-xl font-extrabold text-violet-700">
            Eventify
          </Link>

          <span className="rounded-full bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
            Event Registration
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-8 sm:py-12">

        <Link
          to={`/event/${slug}`}
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-violet-700"
        >
          <ArrowLeft size={17} />
          Back to Event
        </Link>

        <div className="grid items-start gap-7 lg:grid-cols-[1fr_320px]">

          {/* Registration Form */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100">
                <User size={23} className="text-violet-700" />
              </div>

              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  Participant Registration
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Enter your details below.
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-xs leading-5 text-amber-800">
                Development preview: these are example fields. The actual
                published event's registration form will load from the backend.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-7 space-y-6">

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Ticket Category <span className="text-red-500">*</span>
                </label>

                <select
                  required
                  value={ticketType}
                  onChange={(e) => setTicketType(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
                >
                  <option value="">Select ticket category</option>
                  <option value="standard">Standard (Example)</option>
                  <option value="vip">VIP (Example)</option>
                </select>
              </div>

              <div className="border-t border-slate-100 pt-6">
                <h2 className="mb-5 font-bold text-slate-900">
                  Your Information
                </h2>

                <div className="space-y-5">
                  {fields.map((field) => (
                    <div key={field.id}>
                      <label
                        htmlFor={`field-${field.id}`}
                        className="mb-2 block text-sm font-semibold text-slate-700"
                      >
                        {field.label}
                        {field.required && (
                          <span className="ml-1 text-red-500">*</span>
                        )}
                      </label>

                      {renderInput(field)}
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-violet-600 py-3.5 text-sm font-bold text-white hover:bg-violet-700"
              >
                Continue Registration
              </button>

              <p className="text-center text-xs text-slate-400">
                Your registration will be processed securely after
                backend integration.
              </p>
            </form>
          </section>

          {/* Registration Summary */}
          <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100">
                <Ticket size={21} className="text-violet-700" />
              </div>

              <h2 className="font-bold text-slate-900">
                Registration Summary
              </h2>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <p className="text-xs text-slate-500">Event</p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  Event details pending
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Event Reference</p>
                <p className="mt-1 break-all text-sm font-semibold text-slate-800">
                  {slug}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Selected Ticket</p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {ticketType
                    ? ticketType === 'vip'
                      ? 'VIP (Example)'
                      : 'Standard (Example)'
                    : 'Not selected'}
                </p>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <CalendarDays size={16} />
                  Event date pending
                </div>
              </div>
            </div>
          </aside>

        </div>
      </main>
    </div>
  )
}

export default ParticipantRegistration
