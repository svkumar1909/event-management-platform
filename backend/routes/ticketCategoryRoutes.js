
import express from 'express'

import {
  createTicketCategory,
  getTicketCategories,
  updateTicketCategory,
  deleteTicketCategory,
} from '../controllers/ticketCategoryController.js'

import protect from '../middleware/authMiddleware.js'

const router = express.Router()

// All ticket category routes require organization authentication.
router.use(protect)

// Create a ticket category
router.post('/:eventId', createTicketCategory)

// Get all ticket categories for an event
router.get('/:eventId', getTicketCategories)

// Update a ticket category
router.put('/:eventId/:ticketId', updateTicketCategory)

// Delete a ticket category
router.delete('/:eventId/:ticketId', deleteTicketCategory)

export default router
