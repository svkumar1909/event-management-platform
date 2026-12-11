
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import Organization from '../models/Organization.js'

const generateToken = (organizationId) => {
  return jwt.sign(
    { id: organizationId },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )
}

const setTokenCookie = (res, token) => {
  res.cookie('eventify_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  })
}

const getSafeOrganization = (organization) => ({
  id: organization._id,
  organizationName: organization.organizationName,
  email: organization.email,
  phone: organization.phone,
  logo: organization.logo,
  description: organization.description,
  isActive: organization.isActive,
  isEmailVerified: organization.isEmailVerified,
  createdAt: organization.createdAt,
})

// REGISTER ORGANIZATION
export const registerOrganization = async (req, res) => {
  try {
    const {
      organizationName,
      email,
      phone,
      password,
      description,
    } = req.body

    if (!organizationName || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields.',
      })
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must contain at least 8 characters.',
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const existingOrganization = await Organization.findOne({
      email: normalizedEmail,
    })

    if (existingOrganization) {
      return res.status(409).json({
        success: false,
        message: 'An organization with this email already exists.',
      })
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const organization = await Organization.create({
      organizationName,
      email: normalizedEmail,
      phone,
      password: hashedPassword,
      description: description || '',
    })

    const token = generateToken(organization._id)

    setTokenCookie(res, token)

    return res.status(201).json({
      success: true,
      message: 'Organization registered successfully.',
      organization: getSafeOrganization(organization),
    })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'This email is already registered.',
      })
    }

    console.error('Organization registration error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to register organization.',
    })
  }
}

// ORGANIZATION LOGIN
export const loginOrganization = async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      })
    }

    const organization = await Organization.findOne({
      email: email.trim().toLowerCase(),
    }).select('+password')

    if (!organization) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    if (!organization.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your organization account is inactive.',
      })
    }

    const passwordMatches = await bcrypt.compare(
      password,
      organization.password
    )

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    const token = generateToken(organization._id)

    setTokenCookie(res, token)

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      organization: getSafeOrganization(organization),
    })
  } catch (error) {
    console.error('Login error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to login.',
    })
  }
}

// ORGANIZATION LOGOUT
export const logoutOrganization = (req, res) => {
  res.clearCookie('eventify_token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  })

  return res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  })
}

// GET LOGGED-IN ORGANIZATION
export const getCurrentOrganization = async (req, res) => {
  try {
    const organization = await Organization.findById(
      req.organization.id
    )

    if (!organization || !organization.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Organization account not found or inactive.',
      })
    }

    return res.status(200).json({
      success: true,
      organization: getSafeOrganization(organization),
    })
  } catch (error) {
    console.error('Get organization error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch organization profile.',
    })
  }
}
