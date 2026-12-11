import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import dotenv from 'dotenv'

import authRoutes from './routes/authRoutes.js'
import eventRoutes from './routes/eventRoutes.js'
import publicEventRoutes from './routes/publicEventRoutes.js'
import ticketCategoryRoutes from './routes/ticketCategoryRoutes.js'
import registrationRoutes from './routes/registrationRoutes.js'
import landingPageRoutes from './routes/landingPageRoutes.js'
import registrationFormRoutes from './routes/registrationFormRoutes.js'

dotenv.config()

const app = express()

app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })
)

app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Eventify backend is running successfully!',
    timestamp: new Date().toISOString(),
  })
})

// Authentication routes
app.use('/api/auth', authRoutes)

// Public event routes — no authentication required
app.use('/api/public/events', publicEventRoutes)

// Protected event management routes
app.use('/api/events', eventRoutes)

app.use('/api/ticket-categories', ticketCategoryRoutes)

app.use('/api/registrations', registrationRoutes)

app.use('/api/landing-pages', landingPageRoutes)

app.use('/api/registration-forms', registrationFormRoutes)
// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  })
})

export default app
