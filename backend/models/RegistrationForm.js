
import mongoose from 'mongoose'

const formFieldSchema = new mongoose.Schema(
  {
    fieldId: {
      type: String,
      required: true,
    },

    label: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    type: {
      type: String,
      enum: [
        'text',
        'textarea',
        'email',
        'phone',
        'number',
        'dropdown',
        'radio',
        'checkbox',
        'date',
      ],
      required: true,
    },

    placeholder: {
      type: String,
      default: '',
    },

    options: {
      type: [String],
      default: [],
    },

    isRequired: {
      type: Boolean,
      default: false,
    },

    validation: {
      minLength: Number,
      maxLength: Number,
      min: Number,
      max: Number,
      pattern: String,
    },

    order: {
      type: Number,
      default: 0,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { _id: true }
)

const registrationFormSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
      unique: true,
    },

    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },

    title: {
      type: String,
      default: 'Event Registration Form',
      trim: true,
    },

    description: {
      type: String,
      default: '',
      trim: true,
    },

    fields: {
      type: [formFieldSchema],
      default: [],
    },

    isPublished: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
)

const RegistrationForm = mongoose.model(
  'RegistrationForm',
  registrationFormSchema
)

export default RegistrationForm
