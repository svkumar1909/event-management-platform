
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  CalendarDays,
  Clock,
  MapPin,
  Users,
  Ticket,
  ArrowRight,
  CheckCircle2,
  Globe,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react'
import api from '../../services/api'

const PublicEventPage = () => {
  const { slug } = useParams()

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeSection, setActiveSection] = useState('about')

  const [participantName, setParticipantName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [selectedTicket, setSelectedTicket] = useState('')
  const [customResponses, setCustomResponses] = useState({})

  const [submitting, setSubmitting] = useState(false)
  const [registrationMessage, setRegistrationMessage] = useState('')
  const [registrationError, setRegistrationError] = useState('')
  const [registrationResult, setRegistrationResult] = useState(null)

  // Load the published event and its public page data.
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await api.get(`/public/events/${slug}`)

        setData(response.data)

        const categories = response.data.ticketCategories || []

        if (categories.length > 0) {
          setSelectedTicket(categories[0]._id)
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'Unable to load this event. It may not be published.'
        )
      } finally {
        setLoading(false)
      }
    }

    if (slug) fetchEvent()
  }, [slug])

  const event = data?.event
  const landingPage = data?.landingPage
  const registrationForm = data?.registrationForm
  const ticketCategories = data?.ticketCategories || []
  const registrationOpen = data?.registrationOpen === true

  const themeColor = landingPage?.themeColor || '#6D28D9'
  const fontFamily = landingPage?.fontFamily || 'Inter'

  const formFields = useMemo(
    () =>
      (registrationForm?.fields || [])
        .filter((field) => field.isActive !== false)
        .sort((a, b) => (a.order || 0) - (b.order || 0)),
    [registrationForm]
  )

  // Convert the saved page sections into a consistent format.
  const sections = useMemo(() => {
    const savedSections = landingPage?.sections || []

    if (savedSections.length === 0) {
      return [
        {
          id: 'about',
          label: 'About',
          content: landingPage?.description || event?.description || '',
        },
      ]
    }

    return savedSections.map((section, index) => {
      if (typeof section === 'string') {
        return {
          id: section.toLowerCase(),
          label: section,
          content: '',
        }
      }

      const label =
        section.title ||
        section.name ||
        section.type ||
        `Section ${index + 1}`

      return {
        ...section,
        id: String(section.type || section.name || label)
          .toLowerCase()
          .replace(/\s+/g, '-'),
        label,
        content:
          section.content ||
          section.description ||
          section.text ||
          '',
      }
    })
  }, [landingPage, event])

  const updateCustomResponse = (fieldName, value) => {
    setCustomResponses((previous) => ({
      ...previous,
      [fieldName]: value,
    }))
  }

  const getFieldName = (field, index) =>
    field.name || `field_${index + 1}`

  const isBasicField = (field) => {
    const name = `${field.name || ''} ${field.label || ''}`.toLowerCase()

    return (
      name.includes('name') ||
      name.includes('email') ||
      name.includes('phone')
    )
  }

  const renderCustomField = (field, index) => {
    const fieldName = getFieldName(field, index)
    const value = customResponses[fieldName] ?? ''
    const required = Boolean(field.isRequired)

    const inputClass =
      'mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100'

    const options = Array.isArray(field.options)
      ? field.options
      : typeof field.options === 'string'
        ? field.options.split('\n').filter(Boolean)
        : []

    const commonProps = {
      required,
      className: inputClass,
      value,
      onChange: (e) =>
        updateCustomResponse(fieldName, e.target.value),
      placeholder: field.placeholder || `Enter ${field.label}`,
    }

    return (
      <div key={fieldName}>
        <label className="text-sm font-semibold text-slate-700">
          {field.label}
          {required && <span className="text-red-500"> *</span>}
        </label>

        {field.type === 'textarea' && (
          <textarea {...commonProps} rows={3} />
        )}

        {['text', 'email', 'phone', 'number', 'date'].includes(
          field.type
        ) && (
          <input
            {...commonProps}
            type={
              field.type === 'phone'
                ? 'tel'
                : field.type === 'text'
                  ? 'text'
                  : field.type
            }
          />
        )}

        {field.type === 'dropdown' && (
          <select
            {...commonProps}
            className={inputClass}
          >
            <option value="">Select an option</option>
            {options.map((option, optionIndex) => (
              <option key={optionIndex} value={option}>
                {option}
              </option>
            ))}
          </select>
        )}

        {field.type === 'radio' && (
          <div className="mt-3 space-y-2">
            {options.map((option, optionIndex) => (
              <label
                key={optionIndex}
                className="flex items-center gap-2 text-sm text-slate-600"
              >
                <input
                  type="radio"
                  name={fieldName}
                  value={option}
                  checked={value === option}
                  required={required && !value}
                  onChange={(e) =>
                    updateCustomResponse(fieldName, e.target.value)
                  }
                  className="accent-violet-600"
                />
                {option}
              </label>
            ))}
          </div>
        )}

        {field.type === 'checkbox' && (
          <label className="mt-3 flex items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={Boolean(value)}
              required={required}
              onChange={(e) =>
                updateCustomResponse(fieldName, e.target.checked)
              }
              className="h-4 w-4 accent-violet-600"
            />
            {field.placeholder || field.label}
          </label>
        )}
      </div>
    )
  }

  const handleRegistration = async (e) => {
    e.preventDefault()

    setRegistrationMessage('')
    setRegistrationError('')
    setRegistrationResult(null)

    if (!selectedTicket) {
      setRegistrationError('Please select a ticket category.')
      return
    }

    // Include the basic details in customResponses too,
    // because the backend validates every required dynamic field.
    const responses = { ...customResponses }

    formFields.forEach((field, index) => {
      const name = getFieldName(field, index)
      const label = `${field.name || ''} ${field.label || ''}`.toLowerCase()

      if (label.includes('email')) responses[name] = email
      else if (label.includes('phone')) responses[name] = phone
      else if (label.includes('name')) responses[name] = participantName
    })

    try {
      setSubmitting(true)

      const response = await api.post(
        `/public/events/${slug}/register`,
        {
          participantName,
          email,
          phone,
          ticketCategory: selectedTicket,
          customResponses: responses,
        }
      )

      setRegistrationMessage(response.data.message)
      setRegistrationResult(response.data.registration)

      setParticipantName('')
      setEmail('')
      setPhone('')
      setCustomResponses({})
    } catch (err) {
      setRegistrationError(
        err.response?.data?.message ||
          'Registration failed. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const formatDate = (date) => {
    if (!date) return 'Date to be announced'

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  const getSectionContent = (section) => {
    if (section.content) return section.content

    if (section.id === 'about') {
      return landingPage?.description || event?.description
    }

    return 'Details for this section will be announced by the organizer.'
  }

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <LoaderCircle
            size={38}
            className="mx-auto animate-spin text-violet-600"
          />
          <p className="mt-4 text-sm text-slate-500">
            Loading event details...
          </p>
        </div>
      </div>
    )
  }

  // Error / unpublished state
  if (error || !event) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-5">
        <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100">
            <CalendarDays size={30} className="text-violet-600" />
          </div>

          <h1 className="mt-6 text-2xl font-bold text-slate-900">
            Event page is not available
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            {error || 'This event could not be found.'}
          </p>

          <p className="mt-3 text-xs text-slate-400">
            Requested event: {slug}
          </p>

          <Link
            to="/"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700"
          >
            Back to Eventify
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    )
  }

  const availableTickets = ticketCategories.filter(
    (ticket) => Number(ticket.sold || 0) < Number(ticket.quantity || 0)
  )

  const eventDate = event.date || event.startDate
  const eventTime =
    [event.startTime, event.endTime].filter(Boolean).join(' - ') ||
    'Time to be announced'

  return (
    <div
      className="min-h-screen bg-slate-50"
      style={{ fontFamily }}
    >
      {/* Navigation */}
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link
            to="/"
            className="text-xl font-extrabold"
            style={{ color: themeColor }}
          >
            Eventify
          </Link>

          <a
            href="#registration"
            className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
            style={{ backgroundColor: themeColor }}
          >
            Register Now
          </a>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-5 py-8 sm:py-12">
        {/* Event Banner */}
        <section
          className="overflow-hidden rounded-3xl p-8 text-white sm:p-14"
          style={{
            background: `linear-gradient(135deg, ${themeColor}, #312e81)`,
          }}
        >
          <span className="inline-block rounded-full bg-white/15 px-4 py-2 text-xs font-semibold">
            {event.category || 'EVENT'}
          </span>

          <h1 className="mt-6 max-w-3xl text-3xl font-extrabold leading-tight sm:text-5xl">
            {landingPage?.heading || event.name}
          </h1>

          <p className="mt-5 max-w-2xl text-sm leading-7 text-violet-100 sm:text-base">
            {landingPage?.description ||
              event.description ||
              'Discover the event and register to participate.'}
          </p>

          <a
            href="#registration"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-bold hover:bg-violet-50"
            style={{ color: themeColor }}
          >
            Register Now
            <ArrowRight size={18} />
          </a>
        </section>

        {/* Event Information */}
        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: CalendarDays,
              label: 'Event Date',
              value: formatDate(eventDate),
            },
            {
              icon: Clock,
              label: 'Event Time',
              value: eventTime,
            },
            {
              icon: MapPin,
              label: 'Location',
              value: event.venue || 'Venue to be announced',
            },
            {
              icon: Users,
              label: 'Availability',
              value: registrationOpen
                ? `${Math.max(
                    0,
                    Number(event.maxCapacity || 0)
                  )} total capacity`
                : 'Registration closed',
            },
          ].map((item) => {
            const Icon = item.icon

            return (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-xl"
                  style={{ backgroundColor: `${themeColor}18` }}
                >
                  <Icon size={21} style={{ color: themeColor }} />
                </div>

                <p className="mt-4 text-xs font-medium text-slate-500">
                  {item.label}
                </p>

                <p className="mt-1 text-sm font-bold text-slate-800">
                  {item.value}
                </p>
              </div>
            )
          })}
        </section>

        {/* Main Content */}
        <div className="mt-12 grid items-start gap-10 lg:grid-cols-[1fr_360px]">
          <section>
            {/* Dynamic Section Navigation */}
            <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4">
              {sections.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => setActiveSection(section.id)}
                  className={`rounded-xl px-4 py-2 text-sm font-semibold ${
                    activeSection === section.id
                      ? 'text-white'
                      : 'bg-white text-slate-600 hover:bg-violet-50'
                  }`}
                  style={
                    activeSection === section.id
                      ? { backgroundColor: themeColor }
                      : {}
                  }
                >
                  {section.label}
                </button>
              ))}
            </div>

            <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
              {sections
                .filter((section) => section.id === activeSection)
                .map((section) => (
                  <div key={section.id}>
                    <h2 className="text-2xl font-bold text-slate-900">
                      {section.title || section.label}
                    </h2>

                    <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-600">
                      {getSectionContent(section)}
                    </p>

                    {Array.isArray(section.items) &&
                      section.items.length > 0 && (
                        <ul className="mt-5 list-inside list-disc space-y-2 text-sm text-slate-600">
                          {section.items.map((item, index) => (
                            <li key={index}>
                              {typeof item === 'string'
                                ? item
                                : item.title || item.name || ''}
                            </li>
                          ))}
                        </ul>
                      )}
                  </div>
                ))}
            </div>

            {/* Organizer */}
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="font-bold text-slate-900">
                Organized By
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                {event.organizer || 'Event organizer'}
              </p>
            </div>
          </section>

          {/* Registration Panel */}
          <aside
            id="registration"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-6"
          >
            <div className="flex items-center gap-3">
              <div
                className="flex h-11 w-11 items-center justify-center rounded-xl"
                style={{ backgroundColor: `${themeColor}18` }}
              >
                <Ticket size={22} style={{ color: themeColor }} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  Registration
                </h2>
                <p className="text-xs text-slate-500">
                  Select your ticket and register
                </p>
              </div>
            </div>

            {!registrationOpen ? (
              <div className="mt-6 rounded-xl bg-red-50 p-4">
                <p className="text-sm font-semibold text-red-700">
                  Registration is currently closed.
                </p>
              </div>
            ) : availableTickets.length === 0 ? (
              <div className="mt-6 rounded-xl bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-800">
                  Tickets are not available
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  All ticket categories may be sold out or unavailable.
                </p>
              </div>
            ) : (
              <>
                {/* Ticket Categories */}
                <div className="mt-6 space-y-3">
                  <label className="text-sm font-semibold text-slate-700">
                    Select Ticket
                  </label>

                  {availableTickets.map((ticket) => (
                    <label
                      key={ticket._id}
                      className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 ${
                        selectedTicket === ticket._id
                          ? 'border-violet-500 bg-violet-50'
                          : 'border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="ticketCategory"
                          value={ticket._id}
                          checked={selectedTicket === ticket._id}
                          onChange={() => setSelectedTicket(ticket._id)}
                          className="accent-violet-600"
                        />

                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {ticket.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {Math.max(
                              0,
                              Number(ticket.quantity || 0) -
                                Number(ticket.sold || 0)
                            )}{' '}
                            available
                          </p>
                        </div>
                      </div>

                      <p className="text-sm font-bold text-slate-900">
                        {Number(ticket.price) <= 0
                          ? 'Free'
                          : `₹${ticket.price}`}
                      </p>
                    </label>
                  ))}
                </div>

                {/* Registration Form */}
                <form
                  onSubmit={handleRegistration}
                  className="mt-7 space-y-4"
                >
                  <h3 className="text-lg font-bold text-slate-900">
                    {registrationForm?.title ||
                      'Participant Details'}
                  </h3>

                  {registrationForm?.description && (
                    <p className="text-sm leading-6 text-slate-500">
                      {registrationForm.description}
                    </p>
                  )}

                  <div>
                    <label className="text-sm font-semibold text-slate-700">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={participantName}
                      onChange={(e) =>
                        setParticipantName(e.target.value)
                      }
                      placeholder="Enter your full name"
                      className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-slate-700">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-slate-700">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Enter your phone number"
                      className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500"
                    />
                  </div>

                  {formFields.map((field, index) =>
                    isBasicField(field)
                      ? null
                      : renderCustomField(field, index)
                  )}

                  {registrationError && (
                    <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                      <div className="flex items-start gap-2">
                        <AlertCircle size={17} className="mt-0.5 shrink-0" />
                        {registrationError}
                      </div>
                    </div>
                  )}

                  {registrationMessage && (
                    <div className="rounded-xl bg-green-50 p-4 text-sm text-green-800">
                      <div className="flex items-start gap-2 font-semibold">
                        <CheckCircle2 size={18} className="shrink-0" />
                        {registrationMessage}
                      </div>

                      {registrationResult && (
                        <p className="mt-2 text-xs">
                          Registration ID:{' '}
                          <strong>
                            {registrationResult.registrationId}
                          </strong>
                        </p>
                      )}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || !registrationOpen}
                    className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                    style={{ backgroundColor: themeColor }}
                  >
                    {submitting ? (
                      <>
                        <LoaderCircle size={17} className="animate-spin" />
                        Registering...
                      </>
                    ) : (
                      'Complete Registration'
                    )}
                  </button>
                </form>
              </>
            )}

            <div className="mt-5 flex items-start gap-2 text-xs leading-5 text-slate-500">
              <CheckCircle2
                size={16}
                className="mt-0.5 shrink-0"
                style={{ color: themeColor }}
              />
              Your registration details will be submitted securely.
            </div>
          </aside>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-slate-200 bg-white px-5 py-8 text-center">
        <div
          className="flex items-center justify-center gap-2 font-bold"
          style={{ color: themeColor }}
        >
          <Globe size={18} />
          Eventify
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Event management and registration platform
        </p>
      </footer>
    </div>
  )
}

export default PublicEventPage
