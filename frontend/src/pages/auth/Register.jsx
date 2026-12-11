
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDays,
  Eye,
  EyeOff,
  User,
  Mail,
  Phone,
  LockKeyhole,
  Building2,
  Upload,
  ArrowRight,
  FileText,
} from 'lucide-react'

const Register = () => {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [logoPreview, setLogoPreview] = useState(null)

  const [formData, setFormData] = useState({
    organizationName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    description: '',
    logo: null,
    termsAccepted: false,
  })

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target

    if (name === 'logo' && files?.[0]) {
  const file = files[0]
  const allowedTypes = ['image/png', 'image/jpeg', 'image/webp']

  if (!allowedTypes.includes(file.type)) {
    alert('Please upload a PNG, JPG or WEBP image.')
    e.target.value = ''
    return
  }

  if (file.size > 2 * 1024 * 1024) {
    alert('Logo size must not exceed 2 MB.')
    e.target.value = ''
    return
  }

  setFormData((prev) => ({ ...prev, logo: file }))
  setLogoPreview(URL.createObjectURL(file))
  return
}

    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (formData.password !== formData.confirmPassword) {
      alert('Passwords do not match!')
      return
    }

    if (!formData.termsAccepted) {
      alert('Please accept the terms and conditions.')
      return
    }

    console.log('Organization registration data:', formData)
    alert('Registration UI is ready! Backend integration will be added later.')
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-10">

      <div className="w-full max-w-2xl">

        {/* Logo */}
        <Link to="/" className="flex items-center justify-center gap-2 mb-8">
          <div className="bg-violet-600 p-3 rounded-xl">
            <CalendarDays className="text-white" size={28} />
          </div>
          <span className="text-3xl font-bold text-white">Eventify</span>
        </Link>

        {/* Registration Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl">

          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-white">
              Create Your Organization Account
            </h1>
            <p className="text-slate-400 mt-2">
              Start organizing and managing amazing events
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Organization Name */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Organization Name *
              </label>

              <div className="relative">
                <Building2 size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />

                <input
                  type="text"
                  name="organizationName"
                  value={formData.organizationName}
                  onChange={handleChange}
                  placeholder="Enter organization name"
                  required
                  maxLength={100}
                  className="input input-bordered w-full bg-slate-800 border-slate-700 text-white pl-10"
                />
              </div>
            </div>

            {/* Email and Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Organization Email *
                </label>

                <div className="relative">
                  <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="organization@example.com"
                    required
                    className="input input-bordered w-full bg-slate-800 border-slate-700 text-white pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Phone Number *
                </label>

                <div className="relative">
                  <Phone size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />

                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+91 9876543210"
                    required
                    maxLength={20}
                    className="input input-bordered w-full bg-slate-800 border-slate-700 text-white pl-10"
                  />
                </div>
              </div>

            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Password *
              </label>

              <div className="relative">
                <LockKeyhole size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />

                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                  required
                  minLength={8}
                  className="input input-bordered w-full bg-slate-800 border-slate-700 text-white pl-10 pr-12"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <p className="text-xs text-slate-500 mt-2">
                Minimum 8 characters.
              </p>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Confirm Password *
              </label>

              <div className="relative">
                <LockKeyhole size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />

                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm your password"
                  required
                  minLength={8}
                  className="input input-bordered w-full bg-slate-800 border-slate-700 text-white pl-10 pr-12"
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Organization Description
              </label>

              <div className="relative">
                <FileText size={18} className="absolute left-3 top-3 text-slate-500" />

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Tell us about your organization..."
                  rows={4}
                  maxLength={1000}
                  className="textarea textarea-bordered w-full bg-slate-800 border-slate-700 text-white pl-10"
                />
              </div>

              <p className="text-xs text-slate-500 text-right mt-1">
                {formData.description.length}/1000
              </p>
            </div>

            {/* Organization Logo */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Organization Logo
              </label>

              <label className="border-2 border-dashed border-slate-700 rounded-xl p-5 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-violet-500 transition">

                {logoPreview ? (
                  <img
                    src={logoPreview}
                    alt="Organization logo preview"
                    className="w-20 h-20 object-contain rounded-lg"
                  />
                ) : (
                  <Upload size={28} className="text-violet-400" />
                )}

                <span className="text-sm text-slate-300">
                  Click to upload organization logo
                </span>

                <span className="text-xs text-slate-500">
                  PNG, JPG or WEBP
                </span>

                <input
                  type="file"
                  name="logo"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleChange}
                  className="hidden"
                />

              </label>
            </div>

            {/* Terms */}
            <label className="flex items-start gap-3 text-sm text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                name="termsAccepted"
                checked={formData.termsAccepted}
                onChange={handleChange}
                required
                className="checkbox checkbox-primary checkbox-sm mt-0.5"
              />

              <span>
                I agree to the Terms and Conditions and Privacy Policy.
              </span>
            </label>

            {/* Submit */}
            <button
              type="submit"
              className="btn bg-violet-600 hover:bg-violet-700 text-white border-none w-full"
            >
              Create Organization Account
              <ArrowRight size={18} />
            </button>

          </form>

          {/* Login Link */}
          <div className="text-center mt-7 text-sm text-slate-400">
            Already have an account?{' '}
            <Link
              to="/login"
              className="text-violet-400 font-semibold hover:text-violet-300"
            >
              Sign In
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

export default Register
