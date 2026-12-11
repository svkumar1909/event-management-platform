
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../../services/api'
import {
  ArrowLeft,
  Eye,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Palette,
  Type,
  Save,
} from 'lucide-react'
import toast from 'react-hot-toast'

const initialSections = [
  { id: 1, name: 'About', content: 'Learn more about this event.' },
  { id: 2, name: 'Schedule', content: 'Explore the event schedule.' },
  { id: 3, name: 'Speakers', content: 'Meet our speakers and guests.' },
  { id: 4, name: 'Sponsors', content: 'Our event partners and sponsors.' },
  { id: 5, name: 'Venue', content: 'Find information about the event venue.' },
  { id: 6, name: 'FAQs', content: 'Frequently asked questions.' },
  { id: 7, name: 'Contact', content: 'Get in touch with the organizers.' },
]

const availableSections = [
  'About',
  'Schedule',
  'Speakers',
  'Sponsors',
  'Venue',
  'FAQs',
  'Contact',
]

const sectionTypes = {
  About: 'about',
  Schedule: 'schedule',
  Speakers: 'speakers',
  Sponsors: 'sponsors',
  Venue: 'venue',
  FAQs: 'faqs',
  Contact: 'contact',
  Highlights: 'highlights',
}

const sectionNames = {
  about: 'About',
  schedule: 'Schedule',
  speakers: 'Speakers',
  sponsors: 'Sponsors',
  venue: 'Venue',
  faqs: 'FAQs',
  contact: 'Contact',
  highlights: 'Highlights',
  custom: 'Custom',
}

const LandingPageBuilder = () => {
  const { eventId } = useParams()

  const [eventName, setEventName] = useState('Your Event Name')
  const [heading, setHeading] = useState(
    'Create Unforgettable Experiences'
  )
  const [description, setDescription] = useState(
    'Join us for an amazing experience. Discover, connect and learn with us.'
  )
  const [sections, setSections] = useState(initialSections)
  const [primaryColor, setPrimaryColor] = useState('#7c3aed')
  const [fontFamily, setFontFamily] = useState('Arial')
  const [showPreview, setShowPreview] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Load event and saved landing page
  useEffect(() => {
    const loadLandingPage = async () => {
      if (!eventId) {
        toast.error('Event ID is missing.')
        setLoading(false)
        return
      }

      try {
        const [eventResponse, pageResponse] = await Promise.all([
          api.get(`/events/${eventId}`),
          api.get(`/landing-pages/${eventId}`),
        ])

        const event =
          eventResponse.data.event || eventResponse.data.data?.event

        const page = pageResponse.data.landingPage

        if (event?.name) {
          setEventName(event.name)
        }

        if (!page) {
          return
        }

        setHeading(
          page.heading || 'Create Unforgettable Experiences'
        )

        setDescription(
          page.description ||
            'Join us for an amazing experience. Discover, connect and learn with us.'
        )

        if (page.theme?.primaryColor) {
          setPrimaryColor(page.theme.primaryColor)
        }

        if (page.theme?.fontFamily) {
          setFontFamily(page.theme.fontFamily)
        }

        if (Array.isArray(page.sections)) {
          const loadedSections = page.sections.map(
            (section, index) => {
              let content = section.content

              if (typeof content === 'object' && content !== null) {
                content =
                  content.description ||
                  content.content ||
                  ''
              }

              const name =
                sectionNames[section.type] ||
                section.title ||
                'Custom'

              return {
                id: section._id || `saved-${index}`,
                name,
                content:
                  typeof content === 'string' ? content : '',
              }
            }
          )

          setSections(loadedSections)
        }
      } catch (error) {
        console.error('Landing page loading error:', error)

        toast.error(
          error.response?.data?.message ||
            'Unable to load the landing page.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadLandingPage()
  }, [eventId])

  // Move sections up and down
  const moveSection = (index, direction) => {
    const newIndex = index + direction

    if (newIndex < 0 || newIndex >= sections.length) {
      return
    }

    const updatedSections = [...sections]
    const [movedSection] = updatedSections.splice(index, 1)

    updatedSections.splice(newIndex, 0, movedSection)

    setSections(updatedSections)
  }

  // Remove a section
  const removeSection = (id) => {
    setSections((previous) =>
      previous.filter((section) => section.id !== id)
    )
  }

  // Add a section
  const addSection = (name) => {
    if (sections.some((section) => section.name === name)) {
      toast.error('This section already exists.')
      return
    }

    setSections((previous) => [
      ...previous,
      {
        id: Date.now(),
        name,
        content: `Add your ${name.toLowerCase()} information here.`,
      },
    ])

    toast.success(`${name} section added.`)
  }

  // Update section content
  const updateSectionContent = (id, content) => {
    setSections((previous) =>
      previous.map((section) =>
        section.id === id ? { ...section, content } : section
      )
    )
  }

  // Save landing page to MongoDB
  const handleSave = async () => {
    if (!eventId) {
      toast.error('Event ID is missing.')
      return
    }

    if (!heading.trim() || !description.trim()) {
      toast.error('Please enter a heading and description.')
      return
    }

    const pageData = {
      template: 'modern',
      heading: heading.trim(),
      description: description.trim(),
      highlights: [],
      theme: {
        primaryColor,
        fontFamily,
      },
      sections: sections.map((section, index) => ({
        type: sectionTypes[section.name] || 'custom',
        title: section.name,
        content: {
          description: section.content,
        },
        isVisible: true,
        order: index + 1,
      })),
    }

    try {
      setSaving(true)

      const response = await api.put(
        `/landing-pages/${eventId}`,
        pageData
      )

      if (response.data.success) {
        toast.success('Landing page saved successfully!')
      } else {
        toast.error(
          response.data.message || 'Unable to save landing page.'
        )
      }
    } catch (error) {
      console.error('Landing page save error:', error)

      toast.error(
        error.response?.data?.message ||
          'Failed to save landing page. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm font-medium text-slate-600">
          Loading your landing page...
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Header */}
      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 sm:px-8">
        <div className="flex items-center gap-3">
          <Link
            to="/events"
            className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
            aria-label="Back to events"
          >
            <ArrowLeft size={20} />
          </Link>

          <div>
            <h1 className="font-bold text-slate-900">
              Landing Page Builder
            </h1>
            <p className="text-xs text-slate-500">
              Customize your public event page
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowPreview(!showPreview)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Eye size={17} />
            {showPreview ? 'Edit Page' : 'Preview'}
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save size={17} />
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-5 sm:p-8">

        {!showPreview ? (
          <div className="grid gap-7 lg:grid-cols-[1fr_1.2fr]">

            {/* Editor */}
            <div className="space-y-6">

              {/* Event Content */}
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-5 text-lg font-bold text-slate-900">
                  Page Content
                </h2>

                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Event Name
                    </label>
                    <input
                      value={eventName}
                      onChange={(e) => setEventName(e.target.value)}
                      maxLength={120}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Main Heading
                    </label>
                    <input
                      value={heading}
                      onChange={(e) => setHeading(e.target.value)}
                      maxLength={150}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Event Description
                    </label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={4}
                      maxLength={1000}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                    />
                  </div>
                </div>
              </section>

              {/* Appearance */}
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-5 flex items-center gap-2">
                  <Palette size={20} className="text-violet-600" />
                  <h2 className="text-lg font-bold text-slate-900">
                    Appearance
                  </h2>
                </div>

                <div className="mb-5">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Primary Theme Color
                  </label>

                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="h-11 w-14 cursor-pointer rounded-lg border border-slate-200"
                    />

                    <span className="text-sm text-slate-600">
                      {primaryColor}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <Type size={17} />
                    Font Family
                  </label>

                  <select
                    value={fontFamily}
                    onChange={(e) => setFontFamily(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-violet-500"
                  >
                    <option value="Arial">Arial</option>
                    <option value="Inter">Inter</option>
                    <option value="Roboto">Roboto</option>
                    <option value="Poppins">Poppins</option>
                    <option value="Montserrat">Montserrat</option>
                  </select>
                </div>
              </section>

              {/* Sections */}
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-2 text-lg font-bold text-slate-900">
                  Page Sections
                </h2>

                <p className="mb-5 text-sm text-slate-500">
                  Add, remove and reorder the sections on your event page.
                </p>

                <div className="mb-5 space-y-4">
                  {sections.map((section, index) => (
                    <div
                      key={section.id}
                      className="rounded-xl border border-slate-200 p-4"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <span className="font-semibold text-slate-800">
                          {index + 1}. {section.name}
                        </span>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveSection(index, -1)}
                            disabled={index === 0}
                            aria-label={`Move ${section.name} up`}
                            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                          >
                            <ChevronUp size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => moveSection(index, 1)}
                            disabled={index === sections.length - 1}
                            aria-label={`Move ${section.name} down`}
                            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                          >
                            <ChevronDown size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => removeSection(section.id)}
                            aria-label={`Remove ${section.name}`}
                            className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </div>

                      <textarea
                        value={section.content}
                        onChange={(e) =>
                          updateSectionContent(section.id, e.target.value)
                        }
                        rows={2}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
                      />
                    </div>
                  ))}
                </div>

                <div className="border-t border-slate-100 pt-5">
                  <p className="mb-3 text-sm font-semibold text-slate-700">
                    Add a Section
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {availableSections
                      .filter(
                        (name) =>
                          !sections.some((section) => section.name === name)
                      )
                      .map((name) => (
                        <button
                          key={name}
                          type="button"
                          onClick={() => addSection(name)}
                          className="inline-flex items-center gap-1 rounded-lg border border-violet-200 px-3 py-2 text-sm font-medium text-violet-700 hover:bg-violet-50"
                        >
                          <Plus size={15} />
                          {name}
                        </button>
                      ))}
                  </div>

                  {sections.length === 0 && (
                    <p className="mt-3 text-sm text-slate-500">
                      No sections added yet.
                    </p>
                  )}
                </div>
              </section>
            </div>

            {/* Live Preview */}
            <div className="lg:sticky lg:top-28 lg:self-start">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-bold text-slate-800">
                  Live Preview
                </h2>
                <span className="text-xs text-slate-400">
                  Preview only
                </span>
              </div>

              <div
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                style={{ fontFamily }}
              >
                <div
                  className="px-6 py-14 text-center text-white sm:px-10"
                  style={{ backgroundColor: primaryColor }}
                >
                  <p className="mb-4 text-sm font-semibold uppercase tracking-widest opacity-80">
                    {eventName}
                  </p>

                  <h1 className="text-3xl font-bold sm:text-4xl">
                    {heading}
                  </h1>

                  <p className="mx-auto mt-4 max-w-lg text-sm leading-7 opacity-90">
                    {description}
                  </p>

                  <button
                    type="button"
                    className="mt-7 rounded-xl bg-white px-6 py-3 text-sm font-bold"
                    style={{ color: primaryColor }}
                  >
                    Register Now
                  </button>
                </div>

                <div className="divide-y divide-slate-100">
                  {sections.map((section) => (
                    <div key={section.id} className="px-6 py-7">
                      <h2
                        className="mb-3 text-xl font-bold"
                        style={{ color: primaryColor }}
                      >
                        {section.name}
                      </h2>

                      <p className="text-sm leading-7 text-slate-600">
                        {section.content}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Full Preview */
          <div
            className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            style={{ fontFamily }}
          >
            <div
              className="px-6 py-20 text-center text-white sm:px-12"
              style={{ backgroundColor: primaryColor }}
            >
              <p className="mb-4 text-sm font-semibold uppercase tracking-widest opacity-80">
                {eventName}
              </p>

              <h1 className="text-4xl font-bold sm:text-5xl">
                {heading}
              </h1>

              <p className="mx-auto mt-5 max-w-2xl leading-7 opacity-90">
                {description}
              </p>

              <button
                type="button"
                className="mt-8 rounded-xl bg-white px-7 py-3 font-bold"
                style={{ color: primaryColor }}
              >
                Register Now
              </button>
            </div>

            {sections.map((section) => (
              <section
                key={section.id}
                className="border-b border-slate-100 px-6 py-10 sm:px-12"
              >
                <h2
                  className="mb-4 text-2xl font-bold"
                  style={{ color: primaryColor }}
                >
                  {section.name}
                </h2>

                <p className="leading-7 text-slate-600">
                  {section.content}
                </p>
              </section>
            ))}
          </div>
        )}

      </main>
    </div>
  )
}

export default LandingPageBuilder
