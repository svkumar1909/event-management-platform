
import mongoose from 'mongoose'
import Event from '../models/Event.js'
import RegistrationForm from '../models/RegistrationForm.js'

const allowedFieldTypes = [
  'text',
  'textarea',
  'email',
  'phone',
  'number',
  'dropdown',
  'radio',
  'checkbox',
  'date',
]

// GET registration form for an event
export const getRegistrationForm = async (req, res) => {
  try {
    const { eventId } = req.params

    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID.',
      })
    }

    const event = await Event.findOne({
      _id: eventId,
      organization: req.organization.id,
    })

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      })
    }

    const registrationForm = await RegistrationForm.findOne({
      event: eventId,
      organization: req.organization.id,
    })

    return res.status(200).json({
      success: true,
      registrationForm,
    })
  } catch (error) {
    console.error('Get registration form error:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to load registration form.',
    })
  }
}

// CREATE or UPDATE registration form
export const saveRegistrationForm = async (req, res) => {
  try {
    const { eventId } = req.params
    const { title, description, fields } = req.body

    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID.',
      })
    }

    const event = await Event.findOne({
      _id: eventId,
      organization: req.organization.id,
    })

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found or access denied.',
      })
    }

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Form title is required.',
      })
    }

    if (!Array.isArray(fields) || fields.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Add at least one registration field.',
      })
    }

    if (fields.length > 50) {
      return res.status(400).json({
        success: false,
        message: 'A maximum of 50 fields is allowed.',
      })
    }

    const normalizedFields = fields.map((field, index) => {
      const type = field.type

      if (!allowedFieldTypes.includes(type)) {
        throw new Error(`Invalid field type at position ${index + 1}.`)
      }

      const label = String(field.label || '').trim()

      if (!label) {
        throw new Error(`Field ${index + 1} must have a label.`)
      }

      const options = Array.isArray(field.options)
        ? field.options.map((option) => String(option).trim()).filter(Boolean)
        : []

      if (
        ['dropdown', 'radio', 'checkbox'].includes(type) &&
        options.length === 0
      ) {
        throw new Error(`Add options to the field "${label}".`)
      }

      const name =
        String(field.name || label)
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '_')
          .replace(/^_+|_+$/g, '') || `field_${index + 1}`

      return {
        fieldId: String(field.fieldId || `field_${Date.now()}_${index}`),
        label,
        name,
        type,
        placeholder: String(field.placeholder || ''),
        options,
        isRequired: Boolean(field.isRequired),
        validation: field.validation || {},
        order: index,
        isActive: field.isActive !== false,
      }
    })

    const registrationForm = await RegistrationForm.findOneAndUpdate(
      {
        event: eventId,
        organization: req.organization.id,
      },
      {
        $set: {
          title: title.trim(),
          description: String(description || '').trim(),
          fields: normalizedFields,
        },
        $setOnInsert: {
          event: eventId,
          organization: req.organization.id,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    )

    return res.status(200).json({
      success: true,
      message: 'Registration form saved successfully.',
      registrationForm,
    })
  } catch (error) {
    console.error('Save registration form error:', error)

    return res.status(400).json({
      success: false,
      message: error.message || 'Failed to save registration form.',
    })
  }
}
