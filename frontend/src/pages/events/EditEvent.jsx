
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ImagePlus,
  MapPin,
  Globe,
  Building2,
  Clock,
} from 'lucide-react'
import toast from 'react-hot-toast'

const EditEvent = () => {
  const navigate = useNavigate()
  const { eventId } = useParams()

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    eventType: 'offline',
    startDate: '',
    endDate: '',
    startTime: '',
    endTime: '',
    venue: '',
    organizerName: '',
    organizerEmail: '',
    organizerPhone: '',
  })

  const [banner, setBanner] = useState(null)
  const [bannerPreview, setBannerPreview] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleBannerChange = (e) => {
    const file = e.target.files?.[0]

    if (!file) return

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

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
    setBannerPreview(URL.createObjectURL(file))
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (formData.endDate < formData.startDate) {
      toast.error('End date cannot be before start date.')
      return
    }

    if (
      formData.startDate === formData.endDate &&
      formData.endTime <= formData.startTime
    ) {
      toast.error('End time must be after start time.')
      return
    }

    if (formData.eventType === 'offline' && !formData.venue.trim()) {
      toast.error('Please enter the event venue.')
      return
    }

    console.log('Event ID:', eventId)
    console.log('Updated event details:', formData)
    console.log('Updated banner:', banner)

    toast.success('Form validated! Event update API will be connected later.')
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-5 py-5 sm:px-8">
        <div className="mx-auto flex max-w-5xl items-center gap-4">
          <Link
            to="/events"
            className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100"
            aria-label="Back to events"
          >
            <ArrowLeft size={21} />
          </Link>

          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Edit Event
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Update your event information.
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-8 sm:px-8">
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Event data loading and saving will be connected to the backend.
          Event reference: {eventId}
        </div>

        <form onSubmit={handleSubmit} className="space-y-7">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="mb-6 text-lg font-bold text-slate-900">
              Basic Information
            </h2>

            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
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
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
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
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                />
                <p className="mt-1 text-right text-xs text-slate-400">
                  {formData.description.length}/3000 characters
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Event Category *
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-violet-500"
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

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-lg font-bold text-slate-900">
              Event Banner
            </h2>
            <p className="mb-5 mt-1 text-sm text-slate-500">
              Upload JPG, PNG or WEBP, up to 5 MB.
            </p>

            <label className="flex min-h-48 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 hover:border-violet-400 hover:bg-violet-50">
              {bannerPreview ? (
                <img
                  src={bannerPreview}
                  alt="Updated event banner preview"
                  className="h-64 w-full object-cover"
                />
              ) : (
                <>
                  <ImagePlus size={35} className="mb-3 text-violet-500" />
                  <span className="text-sm font-semibold text-slate-700">
                    Click to upload a new banner
                  </span>
                  <span className="mt-1 text-xs text-slate-400">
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

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <Clock className="text-violet-600" size={22} />
              <h2 className="text-lg font-bold text-slate-900">
                Event Schedule
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              {[
                ['Start Date', 'startDate', 'date'],
                ['End Date', 'endDate', 'date'],
                ['Start Time', 'startTime', 'time'],
                ['End Time', 'endTime', 'time'],
              ].map(([label, name, type]) => (
                <div key={name}>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    {label} *
                  </label>
                  <input
                    type={type}
                    name={name}
                    value={formData[name]}
                    onChange={handleChange}
                    min={
                      name === 'endDate'
                        ? formData.startDate
                        : undefined
                    }
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                  />
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <MapPin className="text-violet-600" size={22} />
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Event Location
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Choose how your event will take place.
                </p>
              </div>
            </div>

            <div className="mb-5 grid gap-4 sm:grid-cols-2">
              <label className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${
                formData.eventType === 'offline'
                  ? 'border-violet-500 bg-violet-50'
                  : 'border-slate-200'
              }`}>
                <input
                  type="radio"
                  name="eventType"
                  value="offline"
                  checked={formData.eventType === 'offline'}
                  onChange={handleChange}
                  className="accent-violet-600"
                />
                <Building2 size={20} className="text-violet-600" />
                <span className="text-sm font-semibold">Offline Event</span>
              </label>

              <label className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${
                formData.eventType === 'online'
                  ? 'border-violet-500 bg-violet-50'
                  : 'border-slate-200'
              }`}>
                <input
                  type="radio"
                  name="eventType"
                  value="online"
                  checked={formData.eventType === 'online'}
                  onChange={handleChange}
                  className="accent-violet-600"
                />
                <Globe size={20} className="text-violet-600" />
                <span className="text-sm font-semibold">Online Event</span>
              </label>
            </div>

            {formData.eventType === 'offline' && (
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Venue / Location *
                </label>
                <input
                  type="text"
                  name="venue"
                  value={formData.venue}
                  onChange={handleChange}
                  placeholder="Enter event venue and address"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                />
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-lg font-bold text-slate-900">
              Organizer Details
            </h2>
            <p className="mb-6 mt-1 text-sm text-slate-500">
              Update the contact information for participants.
            </p>

            <div className="grid gap-5 sm:grid-cols-2">
              {[
                ['Organizer Name', 'organizerName', 'text'],
                ['Organizer Email', 'organizerEmail', 'email'],
                ['Organizer Phone', 'organizerPhone', 'tel'],
              ].map(([label, name, type]) => (
                <div key={name} className={name === 'organizerPhone' ? 'sm:col-span-2' : ''}>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    {label} *
                  </label>
                  <input
                    type={type}
                    name={name}
                    value={formData[name]}
                    onChange={handleChange}
                    placeholder={`Enter ${label.toLowerCase()}`}
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                  />
                </div>
              ))}
            </div>
          </section>

          <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => navigate('/events')}
              className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-xl bg-violet-600 px-7 py-3 text-sm font-semibold text-white hover:bg-violet-700"
            >
              Save Changes
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}

export default EditEvent
