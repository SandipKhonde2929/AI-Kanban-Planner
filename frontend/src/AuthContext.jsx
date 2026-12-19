
import { createContext, useContext, useState } from 'react'
import api from './api.js'

const AuthContext = createContext(null)

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('kanban_user')) || null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)

  const save = (data) => {
    localStorage.setItem('kanban_user', JSON.stringify(data))
    setUser(data)
  }

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', {
      email,
      password
    })

    save(data)
    return data
  }

  const register = async (name, email, password) => {
    const { data } = await api.post('/auth/register', {
      name,
      email,
      password
    })

    save(data)
    return data
  }

  const logout = () => {
    localStorage.removeItem('kanban_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
