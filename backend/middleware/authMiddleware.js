
import jwt from 'jsonwebtoken'
import Organization from '../models/Organization.js'

const protect = async (req, res, next) => {
  try {
    const cookieToken = req.cookies?.eventify_token

    const authHeader = req.headers.authorization
    const headerToken = authHeader?.startsWith('Bearer ')
      ? authHeader.split(' ')[1]
      : null

    const token = cookieToken || headerToken

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in.',
      })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    const organization = await Organization.findById(decoded.id)
      .select('_id isActive')

    if (!organization || !organization.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Organization not found or account inactive.',
      })
    }

    req.organization = {
      id: organization._id.toString(),
    }

    next()
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized. Token is invalid or expired.',
    })
  }
}

export default protect
