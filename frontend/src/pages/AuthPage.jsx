
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext.jsx'
import { errorMessage } from '../api.js'

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register'
  const { login, register, user } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = (key) => (e) =>
    setForm({ ...form, [key]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (isRegister) {
        await register(form.name, form.email, form.password)
        navigate('/', { replace: true })
      } else {
        const loggedInUser = await login(form.email, form.password)

        navigate(
          loggedInUser?.role === 'ADMIN'
            ? '/admin'
            : '/',
          { replace: true }
        )
      }
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    'mt-1 w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/20'

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">

        <div className="mb-6 flex items-baseline gap-3">
          <span className="font-display text-4xl font-bold">
          
          </span>
          <span className="font-display text-xl font-medium">
            Kanban Planner
          </span>
        </div>

        <form
          onSubmit={submit}
          className="space-y-4 rounded-lg border border-slate-200 bg-white p-6"
        >
          <h1 className="text-xl font-bold">
            {isRegister ? 'Create your account' : 'Log in'}
          </h1>

          {error && (
            <p role="alert" className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          {isRegister && (
            <label className="block text-sm font-medium">
              Name
              <input
                className={inputClass}
                value={form.name}
                onChange={set('name')}
                required
                autoComplete="name"
              />
            </label>
          )}

          <label className="block text-sm font-medium">
            Email
            <input
              type="email"
              className={inputClass}
              value={form.email}
              onChange={set('email')}
              required
              autoComplete="email"
            />
          </label>

          <label className="block text-sm font-medium">
            Password
            <input
              type="password"
              className={inputClass}
              value={form.password}
              onChange={set('password')}
              required
              minLength={6}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-ink/90 disabled:opacity-60"
          >
            {loading
              ? 'Please wait…'
              : isRegister
                ? 'Create account'
                : 'Log in'}
          </button>

          <p className="text-center text-sm text-slate-600">
            {isRegister ? (
              <>
                Already have an account?{' '}
                <Link to="/login" className="font-medium text-ink underline">
                  Log in
                </Link>
              </>
            ) : (
              <>
                New here?{' '}
                <Link to="/register" className="font-medium text-ink underline">
                  Create an account
                </Link>
              </>
            )}
          </p>
        </form>
      </div>
    </div>
  )
}
