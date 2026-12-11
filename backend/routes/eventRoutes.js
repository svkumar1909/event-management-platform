
import express from 'express'

import {
  createEvent,
  getMyEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  togglePublishEvent,
} from '../controllers/eventController.js'

import protect from '../middleware/authMiddleware.js'

const router = express.Router()

// All event management routes require authentication.
router.use(protect)

// Create an event
router.post('/', createEvent)

// Get all events belonging to the logged-in organization
router.get('/', getMyEvents)

// Get one event
router.get('/:eventId', getEventById)

// Update an event
router.put('/:eventId', updateEvent)

// Delete an event
router.delete('/:eventId', deleteEvent)

// Publish or unpublish an event
router.patch('/:eventId/publish', togglePublishEvent)

export default router
