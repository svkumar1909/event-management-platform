
import express from 'express'

import {
  getRegistrationForm,
  saveRegistrationForm,
} from '../controllers/registrationFormController.js'

import protect from '../middleware/authMiddleware.js'

const router = express.Router()

// All registration form routes require organization authentication.
router.use(protect)

// Get saved form for an event
router.get('/:eventId', getRegistrationForm)

// Create or update form for an event
router.put('/:eventId', saveRegistrationForm)

export default router
