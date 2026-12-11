
import mongoose from 'mongoose'

const eventSchema = new mongoose.Schema(
  {
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: [true, 'Event name is required'],
      trim: true,
      maxlength: 150,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      maxlength: 5000,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    eventType: {
      type: String,
      enum: ['online', 'offline'],
      required: true,
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
    },

    startTime: {
      type: String,
      required: true,
    },

    endTime: {
      type: String,
      required: true,
    },

    venue: {
      type: String,
      default: '',
    },

    meetingUrl: {
      type: String,
      default: '',
    },

    organizerName: {
      type: String,
      required: true,
      trim: true,
    },

    organizerEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    organizerPhone: {
      type: String,
      required: true,
      trim: true,
    },

    banner: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },

    status: {
      type: String,
      enum: ['draft', 'published', 'cancelled'],
      default: 'draft',
      index: true,
    },

    registrationStatus: {
      type: String,
      enum: ['open', 'closed'],
      default: 'open',
    },

    maxCapacity: {
      type: Number,
      min: 1,
      default: 100,
    },

    registrationStart: {
      type: Date,
    },

    registrationEnd: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
)

// Organization event listing index
eventSchema.index({ organization: 1, createdAt: -1 })

const Event = mongoose.model('Event', eventSchema)

export default Event
