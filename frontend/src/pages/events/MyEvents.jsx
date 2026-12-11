
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDays,
  Plus,
  Search,
  Filter,
  Calendar,
  Ticket,
  MoreVertical,
  Pencil,
  Eye,
  Globe,
  Lock,
  Ban,
  Trash2,
  Users,
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../services/api'

const MyEvents = () => {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [activeMenu, setActiveMenu] = useState(null)

  const fetchEvents = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/events')
      const fetchedEvents = response.data.events || []

      setEvents(
        fetchedEvents.map((event) => ({
          ...event,
          id: event._id || event.id,
          date: event.startDate
            ? new Date(event.startDate).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })
            : 'Date not set',
          registrationCount: event.registrationCount || 0,
        }))
      )
    } catch (err) {
      console.error('Fetch events error:', err)
      const message =
        err.response?.data?.message || 'Unable to load your events.'
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [])

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesSearch = (event.name || '')
        .toLowerCase()
        .includes(searchTerm.toLowerCase())

      const matchesStatus =
        statusFilter === 'all' || event.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [events, searchTerm, statusFilter])

  const publishedCount = events.filter(
    (event) => event.status === 'published'
  ).length

  const registrationCount = events.reduce(
    (total, event) => total + (event.registrationCount || 0),
    0
  )

  const updateEvent = async (eventId, updates, successMessage) => {
    try {
      await api.put(`/events/${eventId}`, updates)
      toast.success(successMessage)
      setActiveMenu(null)
      await fetchEvents()
    } catch (err) {
      console.error('Update event error:', err)
      toast.error(
        err.response?.data?.message || 'Unable to update this event.'
      )
    }
  }

  const publishEvent = async (event) => {
    try {
      await api.patch(`/events/${event.id}/publish`)
      toast.success('Event published successfully!')
      setActiveMenu(null)
      await fetchEvents()
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Unable to publish event.'
      )
    }
  }

  const unpublishEvent = async (event) => {
    try {
      await api.patch(`/events/${event.id}/publish`)
      toast.success('Event unpublished successfully!')
      setActiveMenu(null)
      await fetchEvents()
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Unable to unpublish event.'
      )
    }
  }

  const closeRegistrations = async (event) => {
    await updateEvent(
      event.id,
      { registrationStatus: 'closed' },
      'Registrations closed successfully!'
    )
  }

  const cancelEvent = async (event) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel "${event.name}"?`
    )

    if (confirmed) {
      await updateEvent(
        event.id,
        { status: 'cancelled' },
        'Event cancelled successfully!'
      )
    }
  }

  const deleteEvent = async (event) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${event.name}"? This action cannot be undone.`
    )

    if (!confirmed) return

    try {
      await api.delete(`/events/${event.id}`)
      toast.success('Event deleted successfully!')
      setActiveMenu(null)
      await fetchEvents()
    } catch (err) {
      console.error('Delete event error:', err)
      toast.error(
        err.response?.data?.message || 'Unable to delete this event.'
      )
    }
  }

  const getStatusStyle = (status) => {
    const styles = {
      published: 'bg-green-50 text-green-700',
      draft: 'bg-slate-100 text-slate-600',
      cancelled: 'bg-red-50 text-red-700',
    }

    return styles[status] || styles.draft
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="flex flex-col justify-between gap-4 border-b border-slate-200 bg-white px-5 py-5 sm:flex-row sm:items-center sm:px-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            My Events
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create and manage your organization's events.
          </p>
        </div>

        <Link
          to="/events/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
        >
          <Plus size={19} />
          Create Event
        </Link>
      </header>

      <main className="mx-auto max-w-7xl p-5 sm:p-8">
        <div className="mb-7 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Total Events
              </p>
              <CalendarDays className="text-violet-600" size={22} />
            </div>
            <h2 className="text-3xl font-bold text-slate-900">
              {events.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Published Events
              </p>
              <Calendar className="text-green-600" size={22} />
            </div>
            <h2 className="text-3xl font-bold text-slate-900">
              {publishedCount}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Total Registrations
              </p>
              <Ticket className="text-blue-600" size={22} />
            </div>
            <h2 className="text-3xl font-bold text-slate-900">
              {registrationCount}
            </h2>
          </div>
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                All Events
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                View and manage your events here.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search events..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-violet-500 sm:w-56"
                />
              </div>

              <div className="relative">
                <Filter
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-8 text-sm text-slate-900 outline-none focus:border-violet-500 sm:w-40"
                >
                  <option value="all">All statuses</option>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center border-t border-slate-100 py-16">
              <span className="h-9 w-9 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" />
              <p className="mt-4 text-sm text-slate-500">
                Loading your events...
              </p>
            </div>
          ) : error && events.length === 0 ? (
            <div className="border-t border-slate-100 py-16 text-center">
              <p className="font-semibold text-red-600">
                Unable to load events
              </p>
              <p className="mt-2 text-sm text-slate-500">{error}</p>
              <button
                type="button"
                onClick={fetchEvents}
                className="mt-5 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700"
              >
                Try Again
              </button>
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="flex flex-col items-center justify-center border-t border-slate-100 py-16 text-center">
              <div className="mb-5 rounded-full bg-violet-50 p-6 text-violet-500">
                <CalendarDays size={38} />
              </div>

              <h3 className="text-lg font-bold text-slate-900">
                {events.length === 0
                  ? 'No events created yet'
                  : 'No matching events found'}
              </h3>

              <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                {events.length === 0
                  ? "You haven't created any events. Start by creating your first event and customizing its landing page and registration form."
                  : 'Try changing your search term or selecting a different status filter.'}
              </p>

              {events.length === 0 && (
                <Link
                  to="/events/create"
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
                >
                  <Plus size={18} />
                  Create Your First Event
                </Link>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px] text-left">
                <thead>
                  <tr className="border-b border-slate-100 text-xs uppercase text-slate-500">
                    <th className="px-4 py-4 font-semibold">Event</th>
                    <th className="px-4 py-4 font-semibold">Date</th>
                    <th className="px-4 py-4 font-semibold">Registrations</th>
                    <th className="px-4 py-4 font-semibold">Status</th>
                    <th className="px-4 py-4 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredEvents.map((event) => (
                    <tr
                      key={event.id}
                      className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                    >
                      <td className="px-4 py-4">
                        <p className="font-semibold text-slate-800">
                          {event.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {event.category || 'Uncategorized'}
                        </p>
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        {event.date}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        <span className="inline-flex items-center gap-2">
                          <Users size={15} />
                          {event.registrationCount || 0}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(event.status)}`}
                        >
                          {event.status}
                        </span>

                        {event.registrationStatus === 'closed' && (
                          <p className="mt-1 text-xs text-red-600">
                            Registrations closed
                          </p>
                        )}
                      </td>

                      <td className="relative px-4 py-4 text-right">
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          <Link
                            to={`/events/${event.id}/ticket-categories`}
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                          >
                            <Ticket size={14} />
                            Ticket Categories
                          </Link>

                          <Link
                            to={`/events/${event.id}/landing-page-builder`}
                            className="rounded-lg border border-violet-200 px-3 py-2 text-xs font-semibold text-violet-700 hover:bg-violet-50"
                          >
                            Landing Page
                          </Link>

                          <Link
                            to={`/events/${event.id}/registration-form-builder`}
                            className="rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                          >
                            Registration Form
                          </Link>

                          <button
                            type="button"
                            onClick={() =>
                              setActiveMenu(
                                activeMenu === event.id ? null : event.id
                              )
                            }
                            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                            aria-label={`Actions for ${event.name}`}
                          >
                            <MoreVertical size={19} />
                          </button>

                          {activeMenu === event.id && (
                            <div className="absolute right-8 top-12 z-20 w-56 rounded-xl border border-slate-200 bg-white p-2 text-left shadow-xl">
                              <Link
                                to={`/events/${event.id}/edit`}
                                onClick={() => setActiveMenu(null)}
                                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                              >
                                <Pencil size={16} />
                                Edit event
                              </Link>

                              <Link
                                to={`/events/${event.id}/ticket-categories`}
                                onClick={() => setActiveMenu(null)}
                                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                              >
                                <Ticket size={16} />
                                Manage ticket categories
                              </Link>

                              <Link
                                to={`/events/${event.id}/landing-page-builder`}
                                onClick={() => setActiveMenu(null)}
                                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                              >
                                <Eye size={16} />
                                Landing Page Builder
                              </Link>

                              <Link
                                to={`/events/${event.id}/registration-form-builder`}
                                onClick={() => setActiveMenu(null)}
                                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                              >
                                <Users size={16} />
                                Registration Form Builder
                              </Link>

                              <Link
                                to={`/event/${event.slug}`}
                                onClick={() => setActiveMenu(null)}
                                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                              >
                                <Eye size={16} />
                                View public page
                              </Link>

                              {event.status === 'published' ? (
                                <button
                                  type="button"
                                  onClick={() => unpublishEvent(event)}
                                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                                >
                                  <Lock size={16} />
                                  Unpublish
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => publishEvent(event)}
                                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                                >
                                  <Globe size={16} />
                                  Publish
                                </button>
                              )}

                              {event.registrationStatus !== 'closed' && (
                                <button
                                  type="button"
                                  onClick={() => closeRegistrations(event)}
                                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                                >
                                  <Ban size={16} />
                                  Close registrations
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => cancelEvent(event)}
                                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                              >
                                <Ban size={16} />
                                Cancel event
                              </button>

                              <button
                                type="button"
                                onClick={() => deleteEvent(event)}
                                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                              >
                                <Trash2 size={16} />
                                Delete event
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <p className="mt-8 text-center text-xs text-slate-400">
          Eventify Event Management Platform
        </p>
      </main>
    </div>
  )
}

export default MyEvents
