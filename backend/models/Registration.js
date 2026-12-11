
import mongoose from 'mongoose'

const registrationSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
      index: true,
    },

    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },

    registrationId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    participantName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    ticketCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TicketCategory',
      required: true,
    },

    customResponses: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    registrationStatus: {
      type: String,
      enum: ['confirmed', 'cancelled', 'pending'],
      default: 'confirmed',
    },

    paymentStatus: {
      type: String,
      enum: ['free', 'pending', 'paid', 'failed', 'refunded'],
      default: 'free',
    },

    qrCode: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
)

// Prevent duplicate registrations for the same participant and event.
registrationSchema.index(
  { event: 1, email: 1 },
  { unique: true }
)

registrationSchema.index({ event: 1, createdAt: -1 })

const Registration = mongoose.model(
  'Registration',
  registrationSchema
)

export default Registration
