
import express from 'express'

import {
  getMyRegistrations,
} from '../controllers/registrationController.js'

import protect from '../middleware/authMiddleware.js'

const router = express.Router()

// All registration-management routes require authentication
router.use(protect)

// Get registrations for the logged-in organization
router.get('/', getMyRegistrations)

export default router
