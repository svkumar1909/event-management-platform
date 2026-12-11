
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDays,
  Mail,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
} from 'lucide-react'

const ForgotPassword = () => {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    setMessage('')
    setError('')

    if (!email.trim()) {
      setError('Please enter your registered email address.')
      return
    }

    console.log('Password reset requested for:', email)

    setMessage(
      'Password reset functionality will be available once backend integration is completed.'
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">

        {/* Logo */}
        <Link to="/" className="flex items-center justify-center gap-2 mb-8">
          <div className="bg-violet-600 p-3 rounded-xl">
            <CalendarDays className="text-white" size={28} />
          </div>
          <span className="text-3xl font-bold text-white">Eventify</span>
        </Link>

        {/* Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl">

          <div className="w-14 h-14 bg-violet-500/10 rounded-xl flex items-center justify-center mx-auto mb-5">
            <Mail size={27} className="text-violet-400" />
          </div>

          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-white">
              Forgot Password?
            </h1>

            <p className="text-slate-400 mt-3 text-sm leading-6">
              No worries! Enter your registered email address.
              We'll help you reset your password.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    setMessage('')
                    setError('')
                  }}
                  placeholder="you@example.com"
                  required
                  className="input input-bordered w-full bg-slate-800 border-slate-700 text-white pl-10"
                />
              </div>
            </div>

            {/* Success Message */}
            {message && (
              <div className="alert bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm">
                <CheckCircle size={20} />
                <span>{message}</span>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="alert bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              className="btn bg-violet-600 hover:bg-violet-700 text-white border-none w-full"
            >
              Send Reset Link
              <ArrowRight size={18} />
            </button>

          </form>

          {/* Back to Login */}
          <div className="text-center mt-7">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-sm text-violet-400 hover:text-violet-300 font-medium"
            >
              <ArrowLeft size={17} />
              Back to Login
            </Link>
          </div>

        </div>

        <p className="text-center text-slate-600 text-xs mt-6">
          © 2026 Eventify. All rights reserved.
        </p>

      </div>
    </div>
  )
}

export default ForgotPassword
