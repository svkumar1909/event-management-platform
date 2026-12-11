
import dotenv from 'dotenv'
import app from './app.js'
import connectDB from './config/db.js'

dotenv.config()

const PORT = process.env.PORT || 5001

const startServer = async () => {
  try {
    // Connect to MongoDB before starting the server
    await connectDB()

    const server = app.listen(PORT, () => {
      console.log('---------------------------------------')
      console.log('       EVENTIFY BACKEND SERVER')
      console.log('---------------------------------------')
      console.log(`Server running: http://localhost:${PORT}`)
      console.log(`Health check: http://localhost:${PORT}/api/health`)
      console.log('Environment:', process.env.NODE_ENV || 'development')
      console.log('---------------------------------------')
    })

    server.on('error', (error) => {
      console.error('Server error:', error.message)
      process.exit(1)
    })

  } catch (error) {
    console.error('Unable to start Eventify backend.')
    process.exit(1)
  }
}

startServer()
