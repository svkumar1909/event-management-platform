
import express from 'express'

import {
  getLandingPage,
  saveLandingPage,
} from '../controllers/landingPageController.js'

import protect from '../middleware/authMiddleware.js'

const router = express.Router()

// All landing page management routes require authentication
router.use(protect)

// Get saved landing page
router.get('/:eventId', getLandingPage)

// Create or update landing page
router.put('/:eventId', saveLandingPage)

export default router
