
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ImagePlus,
  MapPin,
  Globe,
  Building2,
  Clock,
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../services/api'

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100'

const selectClass =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100'

// Convert 12-hour time into 24-hour format for the backend
const convertTo24Hour = (time, period) => {
  let [hours, minutes] = time.split(':').map(Number)

  if (period === 'AM' && hours === 12) {
    hours = 0
  }

  if (period === 'PM' && hours !== 12) {
    hours += 12
  }

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

const CreateEvent = () => {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    eventType: 'offline',
    startDate: '',
    endDate: '',
    startTime: '10:00',
    startPeriod: 'AM',
    endTime: '05:00',
    endPeriod: 'PM',
    venue: '',
    organizerName: '',
    organizerEmail: '',
    organizerPhone: '',
  })

  const [banner, setBanner] = useState(null)
  const [bannerPreview, setBannerPreview] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Handle all form inputs
  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  // Validate and preview event banner
  const handleBannerChange = (e) => {
    const file = e.target.files?.[0]

    if (!file) return

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ]

    if (!allowedTypes.includes(file.type)) {
      toast.error('Please upload a JPG, PNG, or WEBP image.')
      e.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Banner image must be smaller than 5 MB.')
      e.target.value = ''
      return
    }

    setBanner(file)

    if (bannerPreview) {
      URL.revokeObjectURL(bannerPreview)
    }

    setBannerPreview(URL.createObjectURL(file))
  }

  // Submit event
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (submitting) return

    if (formData.endDate < formData.startDate) {
      toast.error('End date cannot be before start date.')
      return
    }

    const startTime24 = convertTo24Hour(
      formData.startTime,
      formData.startPeriod
    )

    const endTime24 = convertTo24Hour(
      formData.endTime,
      formData.endPeriod
    )

    if (
      formData.startDate === formData.endDate &&
      endTime24 <= startTime24
    ) {
      toast.error('End time must be after start time.')
      return
    }

    if (
      formData.eventType === 'offline' &&
      !formData.venue.trim()
    ) {
      toast.error('Please enter the event venue.')
      return
    }

    try {
      setSubmitting(true)

      // Send event details to backend
      const eventData = {
        ...formData,
        startTime: startTime24,
        endTime: endTime24,
      }

      // AM/PM helper fields are not needed in the database
      delete eventData.startPeriod
      delete eventData.endPeriod

      const response = await api.post('/events', eventData)

      console.log('Created event:', response.data)

      toast.success('Event created successfully!')

      navigate('/dashboard')
    } catch (error) {
      console.error('Create event error:', error)

      toast.error(
        error.response?.data?.message ||
        'Unable to create event. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">

      {/* Header */}
      <header className="border-b border-slate-200 bg-white px-5 py-5 sm:px-8">
        <div className="mx-auto flex max-w-5xl items-center gap-4">

          <Link
            to="/dashboard"
            className="rounded-xl p-2 text-slate-600 transition hover:bg-slate-100"
            aria-label="Back to dashboard"
          >
            <ArrowLeft size={21} />
          </Link>

          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Create New Event
            </h1>

            <p className="mt-1 text-sm text-slate-600">
              Add the basic information about your event.
            </p>
          </div>

        </div>
      </header>

      {/* Main Form */}
      <main className="mx-auto max-w-5xl px-5 py-8 sm:px-8">

        <form onSubmit={handleSubmit} className="space-y-7">

          {/* Basic Information */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

            <div className="mb-6">
              <h2 className="text-lg font-bold text-slate-900">
                Basic Information
              </h2>

              <p className="mt-1 text-sm text-slate-600">
                Tell participants what your event is about.
              </p>
            </div>

            <div className="space-y-5">

              {/* Event Name */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-800">
                  Event Name *
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your event name"
                  maxLength={120}
                  required
                  className={inputClass}
                />
              </div>

              {/* Description */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-800">
                  Description *
                </label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe your event..."
                  rows={5}
                  maxLength={3000}
                  required
                  className={`${inputClass} resize-y`}
                />

                <p className="mt-1 text-right text-xs text-slate-500">
                  {formData.description.length}/3000 characters
                </p>
              </div>

              {/* Category */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-800">
                  Event Category *
                </label>

                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  className={selectClass}
                >
                  <option value="">Select a category</option>
                  <option value="Technology">Technology</option>
                  <option value="Business">Business</option>
                  <option value="Education">Education</option>
                  <option value="Music">Music</option>
                  <option value="Sports">Sports</option>
                  <option value="Entertainment">Entertainment</option>
                  <option value="Workshop">Workshop</option>
                  <option value="Other">Other</option>
                </select>
              </div>

            </div>
          </section>

          {/* Event Banner */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

            <h2 className="text-lg font-bold text-slate-900">
              Event Banner
            </h2>

            <p className="mb-5 mt-1 text-sm text-slate-600">
              Upload an image to represent your event.
              JPG, PNG or WEBP, up to 5 MB.
            </p>

            <label className="flex min-h-48 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 transition hover:border-violet-400 hover:bg-violet-50">

              {bannerPreview ? (
                <img
                  src={bannerPreview}
                  alt="Event banner preview"
                  className="h-64 w-full object-cover"
                />
              ) : (
                <>
                  <ImagePlus
                    size={35}
                    className="mb-3 text-violet-600"
                  />

                  <span className="text-sm font-semibold text-slate-800">
                    Click to upload event banner
                  </span>

                  <span className="mt-1 text-xs text-slate-500">
                    Recommended: 1200 × 600 pixels
                  </span>
                </>
              )}

              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleBannerChange}
                className="hidden"
              />

            </label>
          </section>

          {/* Event Schedule */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

            <div className="mb-6 flex items-center gap-3">
              <Clock className="text-violet-600" size={22} />

              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Event Schedule
                </h2>

                <p className="mt-1 text-sm text-slate-600">
                  Set the starting and ending date and time.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">

              {/* Start Date */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-800">
                  Start Date *
                </label>

                <input
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  min={new Date().toISOString().split('T')[0]}
                  required
                  className={inputClass}
                />
              </div>

              {/* End Date */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-800">
                  End Date *
                </label>

                <input
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleChange}
                  min={
                    formData.startDate ||
                    new Date().toISOString().split('T')[0]
                  }
                  required
                  className={inputClass}
                />
              </div>

              {/* Start Time */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-800">
                  Start Time *
                </label>

                <div className="flex gap-2">

                  <input
                    type="time"
                    name="startTime"
                    value={formData.startTime}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  />

                  <select
                    name="startPeriod"
                    value={formData.startPeriod}
                    onChange={handleChange}
                    className={`${selectClass} max-w-24`}
                  >
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                  </select>

                </div>
              </div>

              {/* End Time */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-800">
                  End Time *
                </label>

                <div className="flex gap-2">

                  <input
                    type="time"
                    name="endTime"
                    value={formData.endTime}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  />

                  <select
                    name="endPeriod"
                    value={formData.endPeriod}
                    onChange={handleChange}
                    className={`${selectClass} max-w-24`}
                  >
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                  </select>

                </div>
              </div>

            </div>
          </section>

          {/* Event Location */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

            <div className="mb-6 flex items-center gap-3">
              <MapPin className="text-violet-600" size={22} />

              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Event Location
                </h2>

                <p className="mt-1 text-sm text-slate-600">
                  Choose how and where your event will take place.
                </p>
              </div>
            </div>

            <div className="mb-5 grid gap-4 sm:grid-cols-2">

              {/* Offline Event */}
              <label
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${
                  formData.eventType === 'offline'
                    ? 'border-violet-500 bg-violet-50'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <input
                  type="radio"
                  name="eventType"
                  value="offline"
                  checked={formData.eventType === 'offline'}
                  onChange={handleChange}
                  className="accent-violet-600"
                />

                <Building2 size={20} className="text-violet-600" />

                <span className="text-sm font-semibold text-slate-900">
                  Offline Event
                </span>
              </label>

              {/* Online Event */}
              <label
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${
                  formData.eventType === 'online'
                    ? 'border-violet-500 bg-violet-50'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <input
                  type="radio"
                  name="eventType"
                  value="online"
                  checked={formData.eventType === 'online'}
                  onChange={handleChange}
                  className="accent-violet-600"
                />

                <Globe size={20} className="text-violet-600" />

                <span className="text-sm font-semibold text-slate-900">
                  Online Event
                </span>
              </label>

            </div>

            {/* Venue */}
            {formData.eventType === 'offline' && (
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-800">
                  Venue / Location *
                </label>

                <input
                  type="text"
                  name="venue"
                  value={formData.venue}
                  onChange={handleChange}
                  placeholder="Enter event venue and address"
                  required
                  className={inputClass}
                />
              </div>
            )}

          </section>

          {/* Organizer Details */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

            <h2 className="text-lg font-bold text-slate-900">
              Organizer Details
            </h2>

            <p className="mb-6 mt-1 text-sm text-slate-600">
              Provide contact information for event participants.
            </p>

            <div className="grid gap-5 sm:grid-cols-2">

              {/* Organizer Name */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-800">
                  Organizer Name *
                </label>

                <input
                  type="text"
                  name="organizerName"
                  value={formData.organizerName}
                  onChange={handleChange}
                  placeholder="Enter organizer name"
                  required
                  className={inputClass}
                />
              </div>

              {/* Organizer Email */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-800">
                  Organizer Email *
                </label>

                <input
                  type="email"
                  name="organizerEmail"
                  value={formData.organizerEmail}
                  onChange={handleChange}
                  placeholder="organizer@example.com"
                  required
                  className={inputClass}
                />
              </div>

              {/* Organizer Phone */}
              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-800">
                  Organizer Phone *
                </label>

                <input
                  type="tel"
                  name="organizerPhone"
                  value={formData.organizerPhone}
                  onChange={handleChange}
                  placeholder="Enter contact number"
                  pattern="[0-9+() -]{7,20}"
                  required
                  className={inputClass}
                />
              </div>

            </div>
          </section>

          {/* Form Actions */}
          <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">

            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              disabled={submitting}
              className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-violet-600 px-7 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Saving Event...' : 'Save Event Details'}
            </button>

          </div>

        </form>
      </main>
    </div>
  )
}

export default CreateEvent
