
import { createContext, useContext, useEffect, useState } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [organization, setOrganization] = useState(null)
  const [loading, setLoading] = useState(true)

  // Check whether an organization is already logged in
  const fetchCurrentOrganization = async () => {
    try {
      const response = await api.get('/auth/me')
      setOrganization(response.data.organization)
    } catch (error) {
      setOrganization(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCurrentOrganization()
  }, [])

  // Organization login
  const login = async (credentials) => {
    const response = await api.post('/auth/login', credentials)
    setOrganization(response.data.organization)
    return response.data
  }

  // Organization registration
  const register = async (organizationData) => {
    const response = await api.post('/auth/register', organizationData)
    setOrganization(response.data.organization)
    return response.data
  }

  // Organization logout
  const logout = async () => {
    try {
      await api.post('/auth/logout')
    } finally {
      setOrganization(null)
    }
  }

  const value = {
    organization,
    loading,
    isAuthenticated: Boolean(organization),
    login,
    register,
    logout,
    fetchCurrentOrganization,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// Custom hook
export const useAuth = () => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
