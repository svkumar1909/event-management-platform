
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

import { useAuth } from '../context/AuthContext'

// Authentication
import Login from '../pages/auth/Login'
import Register from '../pages/auth/Register'
import ForgotPassword from '../pages/auth/ForgotPassword'

// Dashboard
import Dashboard from '../pages/dashboard/Dashboard'

// Events
import CreateEvent from '../pages/events/CreateEvent'
import MyEvents from '../pages/events/MyEvents'
import LandingPageBuilder from '../pages/events/LandingPageBuilder'
import RegistrationFormBuilder from '../pages/events/RegistrationFormBuilder'
import PublicEventPage from '../pages/events/PublicEventPage'
import EditEvent from '../pages/events/EditEvent'
import TicketCategories from '../pages/events/TicketCategories'

// Registrations
import Registrations from '../pages/registrations/Registrations'
import ParticipantRegistration from '../pages/registrations/ParticipantRegistration'

// Redirect users based on authentication
const HomeRedirect = () => {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        Loading Eventify...
      </div>
    )
  }

  return (
    <Navigate
      to={isAuthenticated ? '/dashboard' : '/login'}
      replace
    />
  )
}

const AppRouter = () => {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        reverseOrder={false}
        toastOptions={{ duration: 3000 }}
      />

      <Routes>
        {/* Starting page */}
        <Route path="/" element={<HomeRedirect />} />

        {/* Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Dashboard */}
        <Route path="/dashboard" element={<Dashboard />} />

        {/* Event Management */}
        <Route path="/events" element={<MyEvents />} />
        <Route path="/events/create" element={<CreateEvent />} />

        {/* Edit Event */}
        <Route
          path="/events/:eventId/edit"
          element={<EditEvent />}
        />

        {/* Landing Page Builder */}
        <Route
          path="/events/:eventId/landing-page-builder"
          element={<LandingPageBuilder />}
        />

        {/* Registration Form Builder */}
        <Route
          path="/events/:eventId/registration-form-builder"
          element={<RegistrationFormBuilder />}
        />

        {/* Ticket Categories */}
        <Route
          path="/events/:eventId/ticket-categories"
          element={<TicketCategories />}
        />

        {/* Public Event Pages */}
        <Route
          path="/event/:slug"
          element={<PublicEventPage />}
        />

        <Route
          path="/event/:slug/register"
          element={<ParticipantRegistration />}
        />

        {/* Registrations */}
        <Route
          path="/registrations"
          element={<Registrations />}
        />

        {/* Unknown routes */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRouter
