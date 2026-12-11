
import mongoose from 'mongoose'

const sectionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: [
        'about',
        'schedule',
        'speakers',
        'sponsors',
        'venue',
        'faqs',
        'contact',
        'highlights',
        'custom',
      ],
      required: true,
    },

    title: {
      type: String,
      trim: true,
      maxlength: 150,
      default: '',
    },

    content: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    isVisible: {
      type: Boolean,
      default: true,
    },

    order: {
      type: Number,
      default: 0,
    },
  },
  { _id: true }
)

const landingPageSchema = new mongoose.Schema(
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

    template: {
      type: String,
      default: 'modern',
    },

    heading: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },

    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },

    highlights: [{
      type: String,
      trim: true,
      maxlength: 200,
    }],

    banner: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },

    images: [{
      url: String,
      publicId: String,
      alt: String,
    }],

    theme: {
      primaryColor: {
        type: String,
        default: '#6D28D9',
      },
      secondaryColor: {
        type: String,
        default: '#111827',
      },
      backgroundColor: {
        type: String,
        default: '#FFFFFF',
      },
      fontFamily: {
        type: String,
        default: 'Inter',
      },
    },

    sections: {
      type: [sectionSchema],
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

const LandingPage = mongoose.model(
  'LandingPage',
  landingPageSchema
)

export default LandingPage
