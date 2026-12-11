
import express from 'express'

import {
  registerOrganization,
  loginOrganization,
  logoutOrganization,
  getCurrentOrganization,
} from '../controllers/authController.js'

import protect from '../middleware/authMiddleware.js'

const router = express.Router()

// Organization registration
router.post('/register', registerOrganization)

// Organization login
router.post('/login', loginOrganization)

// Organization logout
router.post('/logout', logoutOrganization)

// Get currently logged-in organization
router.get('/me', protect, getCurrentOrganization)

export default router
