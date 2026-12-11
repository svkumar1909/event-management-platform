
import Registration from '../models/Registration.js'

// Get registrations belonging to the logged-in organization
export const getMyRegistrations = async (req, res) => {
  try {
    const limit = Math.min(
      Math.max(Number.parseInt(req.query.limit, 10) || 20, 1),
      100
    )

    const filter = {
      organization: req.organization.id,
      registrationStatus: { $ne: 'cancelled' },
    }

    const [registrations, total] = await Promise.all([
      Registration.find(filter)
        .populate('event', 'name slug startDate')
        .populate('ticketCategory', 'name price')
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean(),

      Registration.countDocuments(filter),
    ])

    return res.status(200).json({
      success: true,
      total,
      count: registrations.length,
      registrations,
    })
  } catch (error) {
    console.error('Get registrations error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch registrations.',
    })
  }
}
