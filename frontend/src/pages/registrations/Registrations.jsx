
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Users,
  Search,
  Download,
  Filter,
  UserRound,
  CalendarDays,
  Ticket,
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../services/api'

const Registrations = () => {
  const [registrations, setRegistrations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedEvent, setSelectedEvent] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')

  // Fetch registrations
  const fetchRegistrations = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/registrations?limit=100')

      setRegistrations(response.data.registrations || [])
    } catch (err) {
      console.error('Registrations loading error:', err)

      setError(
        err.response?.data?.message ||
        'Unable to load registrations. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRegistrations()
  }, [])

  // Get unique events
  const events = useMemo(() => {
    const uniqueEvents = new Map()

    registrations.forEach((registration) => {
      if (registration.event?._id) {
        uniqueEvents.set(
          registration.event._id,
          registration.event
        )
      }
    })

    return Array.from(uniqueEvents.values())
  }, [registrations])

  // Search and filter registrations
  const filteredRegistrations = useMemo(() => {
    return registrations.filter((registration) => {
      const search = searchTerm.toLowerCase().trim()

      const matchesSearch =
        !search ||
        registration.participantName?.toLowerCase().includes(search) ||
        registration.email?.toLowerCase().includes(search) ||
        registration.phone?.includes(search) ||
        registration.registrationId?.toLowerCase().includes(search) ||
        registration.event?.name?.toLowerCase().includes(search) ||
        registration.ticketCategory?.name?.toLowerCase().includes(search)

      const matchesEvent =
        selectedEvent === 'all' ||
        registration.event?._id === selectedEvent

      const matchesStatus =
        selectedStatus === 'all' ||
        registration.registrationStatus === selectedStatus

      return matchesSearch && matchesEvent && matchesStatus
    })
  }, [registrations, searchTerm, selectedEvent, selectedStatus])

  // Dashboard statistics
  const statistics = [
    {
      title: 'Total Registrations',
      value: registrations.length,
      icon: Users,
      color: 'text-violet-600',
      background: 'bg-violet-50',
    },
    {
      title: 'Confirmed',
      value: registrations.filter(
        (item) => item.registrationStatus === 'confirmed'
      ).length,
      icon: Ticket,
      color: 'text-green-600',
      background: 'bg-green-50',
    },
    {
      title: 'Events with Registrations',
      value: events.length,
      icon: CalendarDays,
      color: 'text-blue-600',
      background: 'bg-blue-50',
    },
  ]

  // Format registration date
  const formatDate = (date) => {
    if (!date) return 'N/A'

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  // Export registrations to CSV
  const exportCSV = () => {
    if (filteredRegistrations.length === 0) {
      toast.error('No registrations available to export.')
      return
    }

    const headers = [
      'Registration ID',
      'Participant Name',
      'Email',
      'Phone',
      'Event',
      'Ticket Category',
      'Registration Status',
      'Payment Status',
      'Registration Date',
    ]

    const rows = filteredRegistrations.map((item) => [
      item.registrationId,
      item.participantName,
      item.email,
      item.phone,
      item.event?.name || '',
      item.ticketCategory?.name || '',
      item.registrationStatus,
      item.paymentStatus,
      formatDate(item.createdAt),
    ])

    const escapeCSV = (value) =>
      `"${String(value ?? '').replace(/"/g, '""')}"`

    const csvContent = [
      headers,
      ...rows,
    ]
      .map((row) => row.map(escapeCSV).join(','))
      .join('\r\n')

    const blob = new Blob(
      ['\uFEFF' + csvContent],
      { type: 'text/csv;charset=utf-8;' }
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'eventify-registrations.csv'

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    URL.revokeObjectURL(url)

    toast.success('Registrations exported successfully!')
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">

      {/* Header */}
      <header className="flex flex-col justify-between gap-4 border-b border-slate-200 bg-white px-5 py-5 sm:flex-row sm:items-center sm:px-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Registrations
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage participants registered for your events.
          </p>
        </div>

        <button
          type="button"
          onClick={exportCSV}
          disabled={loading || filteredRegistrations.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          <Download size={18} />
          Export CSV
        </button>
      </header>

      <main className="mx-auto max-w-7xl p-5 sm:p-8">

        {/* Loading */}
        {loading && (
          <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
            Loading registrations...
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span>{error}</span>

            <button
              type="button"
              onClick={fetchRegistrations}
              className="font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Statistics */}
        <section className="mb-7 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {statistics.map((stat) => {
            const Icon = stat.icon

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>

                  <div className={`rounded-xl p-3 ${stat.background} ${stat.color}`}>
                    <Icon size={21} />
                  </div>
                </div>

                <h2 className="text-3xl font-bold text-slate-900">
                  {loading ? '—' : stat.value}
                </h2>
              </div>
            )
          })}
        </section>

        {/* Registration List */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-900">
              All Participants
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Search and manage your event participants.
            </p>
          </div>

          {/* Search and Filters */}
          <div className="mb-6 grid gap-3 md:grid-cols-3">

            {/* Search */}
            <div className="relative md:col-span-2">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by participant name, email or phone..."
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              />
            </div>

            {/* Event Filter */}
            <div className="flex items-center gap-2">
              <Filter size={17} className="shrink-0 text-slate-400" />

              <select
                value={selectedEvent}
                onChange={(e) => setSelectedEvent(e.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 outline-none focus:border-violet-400"
              >
                <option value="all">All Events</option>

                {events.map((event) => (
                  <option key={event._id} value={event._id}>
                    {event.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-violet-400"
            >
              <option value="all">All Statuses</option>
              <option value="confirmed">Confirmed</option>
              <option value="pending">Pending</option>
              <option value="cancelled">Cancelled</option>
            </select>

          </div>

          <p className="mb-4 text-sm text-slate-500">
            Showing {filteredRegistrations.length} of {registrations.length} registrations
          </p>

          {/* Participant Table */}
          {!loading && filteredRegistrations.length > 0 && (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full min-w-[1200px] text-left text-sm">

                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Participant</th>
                    <th className="px-5 py-4 font-semibold">Email</th>
                    <th className="px-5 py-4 font-semibold">Phone</th>
                    <th className="px-5 py-4 font-semibold">Event</th>
                    <th className="px-5 py-4 font-semibold">Ticket Type</th>
                    <th className="px-5 py-4 font-semibold">Registration ID</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 font-semibold">Date</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredRegistrations.map((registration) => (
                    <tr
                      key={registration._id}
                      className="transition hover:bg-slate-50"
                    >
                      {/* Participant */}
                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {registration.participantName || 'N/A'}
                      </td>

                      {/* Email */}
                      <td className="px-5 py-4 text-slate-600">
                        {registration.email || 'N/A'}
                      </td>

                      {/* Phone */}
                      <td className="px-5 py-4 text-slate-600">
                        {registration.phone || 'N/A'}
                      </td>

                      {/* Event */}
                      <td className="px-5 py-4 font-medium text-slate-700">
                        {registration.event?.name || 'Event unavailable'}
                      </td>

                      {/* Ticket Type */}
                      <td className="px-5 py-4 text-slate-600">
                        {registration.ticketCategory?.name || 'N/A'}
                      </td>

                      {/* Registration ID */}
                      <td className="px-5 py-4 font-mono text-xs text-slate-600">
                        {registration.registrationId || 'N/A'}
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                            registration.registrationStatus === 'confirmed'
                              ? 'bg-green-50 text-green-700'
                              : registration.registrationStatus === 'pending'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-red-50 text-red-700'
                          }`}
                        >
                          {registration.registrationStatus || 'Unknown'}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                        {formatDate(registration.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}

          {/* Empty State */}
          {!loading && filteredRegistrations.length === 0 && (
            <div className="flex flex-col items-center justify-center py-14 text-center">

              <div className="mb-5 rounded-full bg-violet-50 p-6 text-violet-500">
                <UserRound size={38} />
              </div>

              <h3 className="text-lg font-bold text-slate-900">
                {registrations.length === 0
                  ? 'No participants yet'
                  : 'No matching registrations'}
              </h3>

              <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                {registrations.length === 0
                  ? 'Participant information will appear here when someone registers for one of your published events.'
                  : 'Try changing your search term or filters to find participants.'}
              </p>

              {registrations.length === 0 && (
                <Link
                  to="/events"
                  className="mt-6 inline-flex items-center gap-2 rounded-xl border border-violet-200 px-5 py-3 text-sm font-semibold text-violet-700 transition hover:bg-violet-50"
                >
                  <CalendarDays size={18} />
                  View My Events
                </Link>
              )}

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

export default Registrations
