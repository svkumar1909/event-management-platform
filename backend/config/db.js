
import dns from 'node:dns'
import mongoose from 'mongoose'

// Use public DNS resolvers for MongoDB Atlas SRV lookup
dns.setServers(['8.8.8.8', '1.1.1.1'])

const connectDB = async () => {
  try {
    const connection = await mongoose.connect(
      process.env.MONGODB_URI,
      {
        serverSelectionTimeoutMS: 15000,
      }
    )

    console.log('---------------------------------------')
    console.log('       MONGODB CONNECTED')
    console.log('---------------------------------------')
    console.log(`Database: ${connection.connection.name}`)
    console.log(`Host: ${connection.connection.host}`)
    console.log('---------------------------------------')

    return connection
  } catch (error) {
    console.error('MongoDB connection failed:', error.message)
    throw error
  }
}

export default connectDB
