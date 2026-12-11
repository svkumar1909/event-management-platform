
import mongoose from 'mongoose'

import Event from '../models/Event.js'
import TicketCategory from '../models/TicketCategory.js'

// CREATE A TICKET CATEGORY
export const createTicketCategory = async (req, res) => {
  try {
    const { eventId } = req.params
    const { name, description, price, quantity, salesStart, salesEnd } =
      req.body

    if (!mongoose.isValidObjectId(eventId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID.',
      })
    }

    if (!name?.trim() || quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Ticket name and quantity are required.',
      })
    }

    if (
      !Number.isInteger(Number(quantity)) ||
      Number(quantity) < 1
    ) {
      return res.status(400).json({
        success: false,
        message: 'Ticket quantity must be a positive whole number.',
      })
    }

    if (price !== undefined && (!Number.isFinite(Number(price)) || Number(price) < 0)) {
      return res.status(400).json({
        success: false,
        message: 'Ticket price must be zero or greater.',
      })
    }

    if (
      salesStart &&
      salesEnd &&
      new Date(salesEnd) <= new Date(salesStart)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Sales end date must be after sales start date.',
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

    const ticketCategory = await TicketCategory.create({
      event: event._id,
      name: name.trim(),
      description: description || '',
      price: price === undefined ? 0 : Number(price),
      quantity: Number(quantity),
      salesStart: salesStart || undefined,
      salesEnd: salesEnd || undefined,
    })

    return res.status(201).json({
      success: true,
      message: 'Ticket category created successfully.',
      ticketCategory,
    })
  } catch (error) {
    console.error('Create ticket category error:', error)

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A ticket category with this name already exists.',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Unable to create ticket category.',
    })
  }
}

// GET ALL TICKET CATEGORIES FOR AN EVENT
export const getTicketCategories = async (req, res) => {
  try {
    const { eventId } = req.params

    if (!mongoose.isValidObjectId(eventId)) {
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

    const ticketCategories = await TicketCategory.find({
      event: event._id,
    }).sort({ createdAt: 1 })

    return res.status(200).json({
      success: true,
      count: ticketCategories.length,
      ticketCategories,
    })
  } catch (error) {
    console.error('Get ticket categories error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch ticket categories.',
    })
  }
}

// UPDATE A TICKET CATEGORY
export const updateTicketCategory = async (req, res) => {
  try {
    const { eventId, ticketId } = req.params
    const { name, description, price, quantity, salesStart, salesEnd, isActive } =
      req.body

    if (
      !mongoose.isValidObjectId(eventId) ||
      !mongoose.isValidObjectId(ticketId)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event or ticket ID.',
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

    const ticketCategory = await TicketCategory.findOne({
      _id: ticketId,
      event: event._id,
    })

    if (!ticketCategory) {
      return res.status(404).json({
        success: false,
        message: 'Ticket category not found.',
      })
    }

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Ticket name cannot be empty.',
        })
      }
      ticketCategory.name = name.trim()
    }

    if (description !== undefined) {
      ticketCategory.description = description
    }

    if (price !== undefined) {
      if (!Number.isFinite(Number(price)) || Number(price) < 0) {
        return res.status(400).json({
          success: false,
          message: 'Ticket price must be zero or greater.',
        })
      }
      ticketCategory.price = Number(price)
    }

    if (quantity !== undefined) {
      if (
        !Number.isInteger(Number(quantity)) ||
        Number(quantity) < ticketCategory.sold
      ) {
        return res.status(400).json({
          success: false,
          message: `Quantity cannot be less than tickets already sold (${ticketCategory.sold}).`,
        })
      }
      ticketCategory.quantity = Number(quantity)
    }

    if (salesStart !== undefined) {
      ticketCategory.salesStart = salesStart || undefined
    }

    if (salesEnd !== undefined) {
      ticketCategory.salesEnd = salesEnd || undefined
    }

    if (isActive !== undefined) {
      ticketCategory.isActive = Boolean(isActive)
    }

    if (
      ticketCategory.salesStart &&
      ticketCategory.salesEnd &&
      new Date(ticketCategory.salesEnd) <= new Date(ticketCategory.salesStart)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Sales end date must be after sales start date.',
      })
    }

    await ticketCategory.save()

    return res.status(200).json({
      success: true,
      message: 'Ticket category updated successfully.',
      ticketCategory,
    })
  } catch (error) {
    console.error('Update ticket category error:', error)

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A ticket category with this name already exists.',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Unable to update ticket category.',
    })
  }
}

// DELETE A TICKET CATEGORY
export const deleteTicketCategory = async (req, res) => {
  try {
    const { eventId, ticketId } = req.params

    if (
      !mongoose.isValidObjectId(eventId) ||
      !mongoose.isValidObjectId(ticketId)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event or ticket ID.',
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

    const ticketCategory = await TicketCategory.findOne({
      _id: ticketId,
      event: event._id,
    })

    if (!ticketCategory) {
      return res.status(404).json({
        success: false,
        message: 'Ticket category not found.',
      })
    }

    if (ticketCategory.sold > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete a ticket category that has registrations. Deactivate it instead.',
      })
    }

    await ticketCategory.deleteOne  ()

    return res.status(200).json({
      success: true,
      message: 'Ticket category deleted successfully.',
    })
  } catch (error) {
    console.error('Delete ticket category error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to delete ticket category.',
    })
  }
}
