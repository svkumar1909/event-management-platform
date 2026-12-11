
import { useEffect, useMemo, useState } from 'react'
import {
  CalendarDays,
  Users,
  Ticket,
  CalendarCheck,
  Plus,
  ArrowRight,
  Search,
  Bell,
  Settings,
  LayoutDashboard,
  Calendar,
  LogOut,
  Building2,
  Clock,
  ChartNoAxesCombined,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

const Dashboard = () => {
  const navigate = useNavigate()
  const { organization, logout } = useAuth()

  const [events, setEvents] = useState([])
  const [registrations, setRegistrations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        setError('')

        const [eventsResponse, registrationsResponse] =
          await Promise.all([
            api.get('/events'),
            api.get('/registrations?limit=5'),
          ])

        setEvents(eventsResponse.data.events || [])
        setRegistrations(
          registrationsResponse.data.registrations || []
        )
      } catch (err) {
        console.error('Dashboard data error:', err)

        setError(
          err.response?.data?.message ||
          'Unable to load dashboard data. Please try again.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const dashboardStats = useMemo(() => {
    const now = new Date()

    const activeEvents = events.filter(
      (event) => event.status === 'published'
    )

    const upcomingEvents = events.filter((event) => {
      return (
        new Date(event.startDate) >= now &&
        event.status !== 'cancelled'
      )
    })

    const totalRegistrations = events.reduce(
      (total, event) =>
        total + (Number(event.registrationCount) || 0),
      0
    )

    return [
      {
        title: 'Total Events',
        value: events.length,
        description: 'Events created by your organization',
        icon: CalendarDays,
      },
      {
        title: 'Active Events',
        value: activeEvents.length,
        description: 'Currently published events',
        icon: CalendarCheck,
      },
      {
        title: 'Total Registrations',
        value: totalRegistrations,
        description: 'Participants registered',
        icon: Users,
      },
      {
        title: 'Upcoming Events',
        value: upcomingEvents.length,
        description: 'Events scheduled ahead',
        icon: Ticket,
      },
    ]
  }, [events])

  const upcomingEvents = useMemo(() => {
    const now = new Date()

    return events
      .filter(
        (event) =>
          new Date(event.startDate) >= now &&
          event.status !== 'cancelled'
      )
      .sort(
        (a, b) =>
          new Date(a.startDate) - new Date(b.startDate)
      )
      .slice(0, 4)
  }, [events])

  const navigation = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { name: 'My Events', icon: Calendar, path: '/events' },
    { name: 'Registrations', icon: Users, path: '/registrations' },
    { name: 'Analytics', icon: ChartNoAxesCombined, path: '/analytics' },
    { name: 'Settings', icon: Settings, path: '/settings' },
  ]

  const handleLogout = async () => {
    try {
      await logout()
      toast.success('Logged out successfully')
      navigate('/login')
    } catch (err) {
      toast.error('Unable to logout. Please try again.')
    }
  }

  const formatDate = (date) => {
    if (!date) return 'Date not available'

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">

      {/* Sidebar */}
      <aside className="fixed left-0 top-0 z-20 hidden h-screen w-64 border-r border-slate-200 bg-white p-6 lg:block">

        <Link to="/dashboard" className="mb-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white">
            <CalendarDays size={23} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-slate-900">Eventify</h1>
            <p className="text-xs text-slate-500">Event Management</p>
          </div>
        </Link>

        <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </p>

        <nav className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon

            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  item.name === 'Dashboard'
                    ? 'bg-violet-50 text-violet-700'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon size={19} />
                {item.name}
              </Link>
            )
          })}
        </nav>

        <div className="absolute bottom-6 left-6 right-6">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-64">

        {/* Top Navbar */}
        <header className="sticky top-0 z-10 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
          <div>
            <p className="text-sm text-slate-500">Workspace</p>
            <h2 className="text-lg font-bold text-slate-900">Dashboard</h2>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label="Search"
              className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
            >
              <Search size={20} />
            </button>

            <button
              type="button"
              aria-label="Notifications"
              className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
            >
              <Bell size={20} />
            </button>

            <div
              title={organization?.organizationName || 'Organization'}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-100 font-semibold text-violet-700"
            >
              <Building2 size={19} />
            </div>
          </div>
        </header>

        {/* Dashboard Body */}
        <div className="p-5 sm:p-8">

          {/* Welcome Section */}
          <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                Welcome{organization?.organizationName
                  ? `, ${organization.organizationName}`
                  : ' to Eventify'}!
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Manage your events and registrations from one place.
              </p>
            </div>

            <Link
              to="/events/create"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700"
            >
              <Plus size={19} />
              Create Event
            </Link>
          </section>

          {/* Loading and Error */}
          {loading && (
            <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
              Loading your dashboard data...
            </div>
          )}

          {error && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <span>{error}</span>
              <button
                onClick={() => window.location.reload()}
                className="font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}

          {/* Statistics */}
          <section className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {dashboardStats.map((stat) => {
              const Icon = stat.icon

              return (
                <div
                  key={stat.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                      <Icon size={22} />
                    </div>

                    <span className="text-2xl font-bold text-slate-900">
                      {loading ? '—' : stat.value}
                    </span>
                  </div>

                  <h3 className="font-semibold text-slate-800">
                    {stat.title}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {stat.description}
                  </p>
                </div>
              )
            })}
          </section>

          {/* Getting Started */}
          <section className="mb-8 rounded-2xl border border-violet-100 bg-violet-50 p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-violet-700">
                  <Clock size={14} />
                  Getting Started
                </div>

                <h2 className="text-xl font-bold text-slate-900">
                  Ready to host your first event?
                </h2>

                <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
                  Create your first event, customize its landing page,
                  configure registration forms, and start accepting participants.
                </p>
              </div>

              <Link
                to="/events/create"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
              >
                Get Started
                <ArrowRight size={18} />
              </Link>
            </div>
          </section>

          {/* Events and Registrations */}
          <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">

            {/* Upcoming Events */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-slate-900">Upcoming Events</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Your scheduled events
                  </p>
                </div>

                <Link
                  to="/events"
                  className="text-sm font-semibold text-violet-600 hover:text-violet-800"
                >
                  View All
                </Link>
              </div>

              {!loading && upcomingEvents.length > 0 ? (
                <div className="space-y-4">
                  {upcomingEvents.map((event) => (
                    <div
                      key={event._id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-4"
                    >
                      <div className="min-w-0">
                        <h3 className="truncate font-semibold text-slate-800">
                          {event.name}
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          {formatDate(event.startDate)}
                        </p>
                      </div>

                      <span className="shrink-0 rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold capitalize text-violet-700">
                        {event.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : !loading ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <div className="mb-4 rounded-full bg-slate-100 p-5 text-slate-400">
                    <CalendarDays size={30} />
                  </div>

                  <h3 className="font-semibold text-slate-800">
                    No upcoming events
                  </h3>

                  <p className="mt-2 max-w-xs text-sm text-slate-500">
                    Your upcoming events will appear here after you create them.
                  </p>

                  <Link
                    to="/events/create"
                    className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-violet-600 hover:text-violet-800"
                  >
                    <Plus size={17} />
                    Create your first event
                  </Link>
                </div>
              ) : null}
            </div>

            {/* Recent Registrations */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-slate-900">
                    Recent Registrations
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Latest participant registrations
                  </p>
                </div>

                <Link
                  to="/registrations"
                  className="text-sm font-semibold text-violet-600 hover:text-violet-800"
                >
                  View All
                </Link>
              </div>

              {!loading && registrations.length > 0 ? (
                <div className="space-y-3">
                  {registrations.map((registration) => (
                    <div
                      key={registration._id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-4"
                    >
                      <div className="min-w-0">
                        <h3 className="truncate font-semibold text-slate-800">
                          {registration.participantName}
                        </h3>

                        <p className="mt-1 truncate text-xs text-slate-500">
                          {registration.email}
                        </p>

                        <p className="mt-1 truncate text-xs text-slate-500">
                          {registration.event?.name || 'Event unavailable'}
                        </p>
                      </div>

                      <div className="shrink-0 text-right">
                        <span className="inline-block rounded-full bg-green-50 px-3 py-1 text-xs font-semibold capitalize text-green-700">
                          {registration.registrationStatus}
                        </span>

                        <p className="mt-2 text-xs text-slate-400">
                          {formatDate(registration.createdAt)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : !loading ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <div className="mb-4 rounded-full bg-slate-100 p-5 text-slate-400">
                    <Users size={30} />
                  </div>

                  <h3 className="font-semibold text-slate-800">
                    No registrations yet
                  </h3>

                  <p className="mt-2 max-w-xs text-sm text-slate-500">
                    Participant details will appear here when people register
                    for your published events.
                  </p>
                </div>
              ) : null}
            </div>
          </section>

          {/* Footer */}
          <footer className="mt-10 border-t border-slate-200 py-5 text-center text-xs text-slate-400">
            Eventify Event Management Platform
          </footer>
        </div>
      </main>
    </div>
  )
}

export default Dashboard
