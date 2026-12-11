
import mongoose from 'mongoose'

const ticketCategorySchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },

    price: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    sold: {
      type: Number,
      default: 0,
      min: 0,
    },

    salesStart: {
      type: Date,
    },

    salesEnd: {
      type: Date,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
)

ticketCategorySchema.index({ event: 1, name: 1 }, { unique: true })

const TicketCategory = mongoose.model(
  'TicketCategory',
  ticketCategorySchema
)

export default TicketCategory
