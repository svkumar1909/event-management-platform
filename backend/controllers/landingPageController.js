
import mongoose from 'mongoose'
import Event from '../models/Event.js'
import LandingPage from '../models/LandingPage.js'

// Get landing page for an organization's event
export const getLandingPage = async (req, res) => {
  try {
    const { eventId } = req.params

    if (!mongoose.isValidObjectId(eventId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID.',
      })
    }

    const event = await Event.findOne({
      _id: eventId,
      organization: req.organization.id,
    })

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      })
    }

    const landingPage = await LandingPage.findOne({
      event: eventId,
      organization: req.organization.id,
    })

    return res.status(200).json({
      success: true,
      landingPage,
    })
  } catch (error) {
    console.error('Get landing page error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch landing page.',
    })
  }
}

// Create or update an organization's event landing page
export const saveLandingPage = async (req, res) => {
  try {
    const { eventId } = req.params

    if (!mongoose.isValidObjectId(eventId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID.',
      })
    }

    const event = await Event.findOne({
      _id: eventId,
      organization: req.organization.id,
    })

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      })
    }

    const {
      template,
      heading,
      description,
      highlights,
      banner,
      images,
      theme,
      sections,
    } = req.body

    if (
      heading !== undefined &&
      (typeof heading !== 'string' || heading.length > 200)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Heading must be a string of at most 200 characters.',
      })
    }

    if (
      description !== undefined &&
      (typeof description !== 'string' || description.length > 2000)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Description must be a string of at most 2000 characters.',
      })
    }

    if (highlights !== undefined && !Array.isArray(highlights)) {
      return res.status(400).json({
        success: false,
        message: 'Highlights must be an array.',
      })
    }

    if (sections !== undefined && !Array.isArray(sections)) {
      return res.status(400).json({
        success: false,
        message: 'Sections must be an array.',
      })
    }

    if (sections && sections.length > 20) {
      return res.status(400).json({
        success: false,
        message: 'You can add a maximum of 20 sections.',
      })
    }

    if (images !== undefined && !Array.isArray(images)) {
      return res.status(400).json({
        success: false,
        message: 'Images must be an array.',
      })
    }

    const allowedSectionTypes = [
      'about',
      'schedule',
      'speakers',
      'sponsors',
      'venue',
      'faqs',
      'contact',
      'highlights',
      'custom',
    ]

    if (
      sections &&
      sections.some(
        (section) =>
          !section ||
          !allowedSectionTypes.includes(section.type) ||
          typeof section.title !== 'string'
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'One or more landing page sections are invalid.',
      })
    }

    const allowedFonts = [
      'Inter',
      'Roboto',
      'Poppins',
      'Arial',
      'Montserrat',
    ]

    const safeTheme = {}

    if (theme !== undefined) {
      if (!theme || typeof theme !== 'object' || Array.isArray(theme)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid theme configuration.',
        })
      }

      for (const key of [
        'primaryColor',
        'secondaryColor',
        'backgroundColor',
      ]) {
        if (theme[key] !== undefined) {
          if (
            typeof theme[key] !== 'string' ||
            !/^#[0-9A-Fa-f]{6}$/.test(theme[key])
          ) {
            return res.status(400).json({
              success: false,
              message: `Invalid ${key}. Use a six-digit hex color.`,
            })
          }

          safeTheme[key] = theme[key]
        }
      }

      if (theme.fontFamily !== undefined) {
        if (!allowedFonts.includes(theme.fontFamily)) {
          return res.status(400).json({
            success: false,
            message: 'Unsupported font family.',
          })
        }

        safeTheme.fontFamily = theme.fontFamily
      }
    }

    const updateData = {}

    if (template !== undefined) updateData.template = template
    if (heading !== undefined) updateData.heading = heading
    if (description !== undefined) updateData.description = description
    if (highlights !== undefined) updateData.highlights = highlights
    if (banner !== undefined) updateData.banner = banner
    if (images !== undefined) updateData.images = images
    if (sections !== undefined) updateData.sections = sections

    if (Object.keys(safeTheme).length > 0) {
      updateData.theme = safeTheme
    }

    const landingPage = await LandingPage.findOneAndUpdate(
      {
        event: eventId,
        organization: req.organization.id,
      },
      {
        $set: updateData,
        $setOnInsert: {
          event: eventId,
          organization: req.organization.id,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    )

    return res.status(200).json({
      success: true,
      message: 'Landing page saved successfully.',
      landingPage,
    })
  } catch (error) {
    console.error('Save landing page error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to save landing page.',
      error: error.message,
    })
  }
}
