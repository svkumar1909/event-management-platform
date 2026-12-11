
import { randomBytes } from 'node:crypto'

import Event from '../models/Event.js'
import LandingPage from '../models/LandingPage.js'
import RegistrationForm from '../models/RegistrationForm.js'
import TicketCategory from '../models/TicketCategory.js'
import Registration from '../models/Registration.js'

// GET A PUBLISHED EVENT BY SLUG
export const getPublicEvent = async (req, res) => {
  try {
    const event = await Event.findOne({
      slug: req.params.slug,
      status: 'published',
    }).select('-organization')

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      })
    }

    const [landingPage, registrationForm, ticketCategories] =
      await Promise.all([
        LandingPage.findOne({
          event: event._id,
          isPublished: true,
        }).select('-organization'),

        RegistrationForm.findOne({
          event: event._id,
          isPublished: true,
        }).select('-organization'),

        TicketCategory.find({
          event: event._id,
          isActive: true,
        }).select('-event'),
      ])

    return res.status(200).json({
      success: true,
      event,
      landingPage,
      registrationForm,
      ticketCategories,
      registrationOpen: event.registrationStatus === 'open',
    })
  } catch (error) {
    console.error('Get public event error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch public event.',
    })
  }
}

// REGISTER A PARTICIPANT FOR A PUBLISHED EVENT
export const registerParticipant = async (req, res) => {
  let reservedTicketCategoryId = null

  try {
    const { slug } = req.params
    const {
      participantName,
      email,
      phone,
      ticketCategory,
      customResponses = {},
    } = req.body

    // 1. Validate basic participant details
    if (
      !participantName?.trim() ||
      !email?.trim() ||
      !phone?.trim() ||
      !ticketCategory
    ) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, phone, and ticket category are required.',
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      })
    }

    if (typeof customResponses !== 'object' || Array.isArray(customResponses)) {
      return res.status(400).json({
        success: false,
        message: 'Custom form responses must be an object.',
      })
    }

    // 2. Find the published event
    const event = await Event.findOne({
      slug,
      status: 'published',
    })

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found or not published.',
      })
    }

    // 3. Check registration status
    if (event.registrationStatus !== 'open') {
      return res.status(400).json({
        success: false,
        message: 'Registration for this event is closed.',
      })
    }

    const now = new Date()

    if (event.registrationStart && now < event.registrationStart) {
      return res.status(400).json({
        success: false,
        message: 'Registration has not started yet.',
      })
    }

    if (event.registrationEnd && now > event.registrationEnd) {
      return res.status(400).json({
        success: false,
        message: 'The registration deadline has passed.',
      })
    }

    // 4. Check whether this participant has already registered
    const existingRegistration = await Registration.findOne({
      event: event._id,
      email: normalizedEmail,
      registrationStatus: { $ne: 'cancelled' },
    })

    if (existingRegistration) {
      return res.status(409).json({
        success: false,
        message: 'You have already registered for this event.',
      })
    }

    // 5. Validate the published dynamic registration form
    const registrationForm = await RegistrationForm.findOne({
      event: event._id,
      isPublished: true,
    })

    if (registrationForm) {
      const activeFields = registrationForm.fields.filter(
        (field) => field.isActive !== false
      )

      for (const field of activeFields) {
        const value = customResponses[field.name]

        if (
          field.isRequired &&
          (value === undefined ||
            value === null ||
            String(value).trim() === '')
        ) {
          return res.status(400).json({
            success: false,
            message: `${field.label} is required.`,
          })
        }

        if (value !== undefined && value !== null && value !== '') {
          if (
            field.type === 'email' &&
            !emailPattern.test(String(value).trim())
          ) {
            return res.status(400).json({
              success: false,
              message: `Please enter a valid ${field.label}.`,
            })
          }

          if (
            field.validation?.minLength &&
            String(value).length < field.validation.minLength
          ) {
            return res.status(400).json({
              success: false,
              message: `${field.label} must contain at least ${field.validation.minLength} characters.`,
            })
          }

          if (
            field.validation?.maxLength &&
            String(value).length > field.validation.maxLength
          ) {
            return res.status(400).json({
              success: false,
              message: `${field.label} cannot exceed ${field.validation.maxLength} characters.`,
            })
          }
        }
      }
    }

    // 6. Check total event capacity
    const currentRegistrations = await Registration.countDocuments({
      event: event._id,
      registrationStatus: { $ne: 'cancelled' },
    })

    if (currentRegistrations >= event.maxCapacity) {
      return res.status(400).json({
        success: false,
        message: 'Sorry, this event is fully booked.',
      })
    }

    // 7. Find and validate the selected ticket category
    const selectedTicket = await TicketCategory.findOne({
      _id: ticketCategory,
      event: event._id,
      isActive: true,
    })

    if (!selectedTicket) {
      return res.status(404).json({
        success: false,
        message: 'Selected ticket category was not found.',
      })
    }

    if (selectedTicket.salesStart && now < selectedTicket.salesStart) {
      return res.status(400).json({
        success: false,
        message: 'Ticket sales have not started yet.',
      })
    }

    if (selectedTicket.salesEnd && now > selectedTicket.salesEnd) {
      return res.status(400).json({
        success: false,
        message: 'Ticket sales for this category have ended.',
      })
    }

    // 8. Reserve one ticket atomically
    const reservedTicket = await TicketCategory.findOneAndUpdate(
      {
        _id: selectedTicket._id,
        event: event._id,
        isActive: true,
        $expr: {
          $lt: [{ $ifNull: ['$sold', 0] }, '$quantity'],
        },
      },
      {
        $inc: { sold: 1 },
      },
      {
        new: true,
      }
    )

    if (!reservedTicket) {
      return res.status(400).json({
        success: false,
        message: 'This ticket category is sold out.',
      })
    }

    reservedTicketCategoryId = reservedTicket._id

    // 9. Generate a unique registration ID
    const registrationId = `EVT-${Date.now()}-${randomBytes(3)
      .toString('hex')
      .toUpperCase()}`

    // 10. Determine registration and payment status
    const isFreeTicket = Number(selectedTicket.price) <= 0

    const registration = await Registration.create({
      event: event._id,
      organization: event.organization,
      registrationId,
      participantName: participantName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      ticketCategory: selectedTicket._id,
      customResponses,
      registrationStatus: isFreeTicket ? 'confirmed' : 'pending',
      paymentStatus: isFreeTicket ? 'free' : 'pending',
    })

    // Ticket reservation is now saved successfully.
    reservedTicketCategoryId = null

    return res.status(201).json({
      success: true,
      message: isFreeTicket
        ? 'Registration completed successfully!'
        : 'Registration saved. Payment is pending.',
      registration: {
        registrationId: registration.registrationId,
        participantName: registration.participantName,
        email: registration.email,
        eventName: event.name,
        ticketCategory: selectedTicket.name,
        registrationStatus: registration.registrationStatus,
        paymentStatus: registration.paymentStatus,
        createdAt: registration.createdAt,
      },
    })
  } catch (error) {
    console.error('Participant registration error:', error)

    // Release the reserved ticket if saving the registration failed.
    if (reservedTicketCategoryId) {
      await TicketCategory.updateOne(
        { _id: reservedTicketCategoryId },
        { $inc: { sold: -1 } }
      )
    }

    // MongoDB duplicate-key error
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'You have already registered for this event.',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Unable to complete registration. Please try again.',
    })
  }
}
