
import Event from '../models/Event.js'
import Registration from '../models/Registration.js'

// CREATE EVENT
export const createEvent = async (req, res) => {
  try {
    const {
      name,
      description,
      category,
      eventType,
      startDate,
      endDate,
      startTime,
      endTime,
      venue,
      meetingUrl,
      organizerName,
      organizerEmail,
      organizerPhone,
      maxCapacity,
      registrationStart,
      registrationEnd,
    } = req.body

    if (!name || !startDate || !endDate || !eventType) {
      return res.status(400).json({
        success: false,
        message: 'Name, start date, end date and event type are required.',
      })
    }

    const slugBase = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')

    const slug = `${slugBase}-${Date.now().toString(36)}`

    const event = await Event.create({
      organization: req.organization.id,
      name,
      slug,
      description,
      category,
      eventType,
      startDate,
      endDate,
      startTime,
      endTime,
      venue,
      meetingUrl,
      organizerName,
      organizerEmail,
      organizerPhone,
      maxCapacity: maxCapacity || 100,
      registrationStart,
      registrationEnd,
    })

    return res.status(201).json({
      success: true,
      message: 'Event created successfully.',
      event,
    })
  } catch (error) {
    console.error('Create event error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to create event.',
    })
  }
}

// GET ALL EVENTS OF LOGGED-IN ORGANIZATION
// Also returns the real registration count for every event.
export const getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({
      organization: req.organization.id,
    }).sort({ createdAt: -1 }).lean()

    const eventsWithCounts = await Promise.all(
      events.map(async (event) => {
        const registrationCount = await Registration.countDocuments({
          event: event._id,
          registrationStatus: { $ne: 'cancelled' },
        })

        return {
          ...event,
          registrationCount,
        }
      })
    )

    return res.status(200).json({
      success: true,
      count: eventsWithCounts.length,
      events: eventsWithCounts,
    })
  } catch (error) {
    console.error('Get events error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch events.',
    })
  }
}

// GET SINGLE EVENT
export const getEventById = async (req, res) => {
  try {
    const event = await Event.findOne({
      _id: req.params.eventId,
      organization: req.organization.id,
    }).lean()

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      })
    }

    const registrationCount = await Registration.countDocuments({
      event: event._id,
      registrationStatus: { $ne: 'cancelled' },
    })

    return res.status(200).json({
      success: true,
      event: {
        ...event,
        registrationCount,
      },
    })
  } catch (error) {
    console.error('Get event error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch event.',
    })
  }
}

// UPDATE EVENT
export const updateEvent = async (req, res) => {
  try {
    const allowedFields = [
      'name',
      'description',
      'category',
      'eventType',
      'startDate',
      'endDate',
      'startTime',
      'endTime',
      'venue',
      'meetingUrl',
      'organizerName',
      'organizerEmail',
      'organizerPhone',
      'maxCapacity',
      'registrationStart',
      'registrationEnd',
      'banner',
      'registrationStatus',
    ]

    const updates = {}

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field]
      }
    })

    if (updates.name) {
      const slugBase = updates.name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')

      updates.slug = `${slugBase}-${Date.now().toString(36)}`
    }

    const event = await Event.findOneAndUpdate(
      {
        _id: req.params.eventId,
        organization: req.organization.id,
      },
      updates,
      {
        new: true,
        runValidators: true,
      }
    )

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Event updated successfully.',
      event,
    })
  } catch (error) {
    console.error('Update event error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to update event.',
    })
  }
}

// DELETE EVENT
export const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findOneAndDelete({
      _id: req.params.eventId,
      organization: req.organization.id,
    })

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Event deleted successfully.',
    })
  } catch (error) {
    console.error('Delete event error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to delete event.',
    })
  }
}

// PUBLISH / UNPUBLISH EVENT
export const togglePublishEvent = async (req, res) => {
  try {
    const event = await Event.findOne({
      _id: req.params.eventId,
      organization: req.organization.id,
    })

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      })
    }

    event.status = event.status === 'published' ? 'draft' : 'published'

    await event.save()

    return res.status(200).json({
      success: true,
      message: `Event ${
        event.status === 'published' ? 'published' : 'unpublished'
      } successfully.`,
      event,
    })
  } catch (error) {
    console.error('Toggle publish error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to change event publishing status.',
    })
  }
}
