
import { useEffect, useState } from 'react'
import api from '../api.js'

const initialForm = {
  title: '',
  description: '',
  priority: 'MEDIUM',
  assignedUserId: '',
}

export default function AssignTask() {
  const [users, setUsers] = useState([])
  const [form, setForm] = useState(initialForm)
  const [loadingUsers, setLoadingUsers] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await api.get('/admin/users')
        setUsers(response.data.filter(user => user.role === 'USER'))
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load users.')
      } finally {
        setLoadingUsers(false)
      }
    }

    fetchUsers()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    setSuccess('')

    try {
      const response = await api.post('/admin/tasks', form)

      setSuccess(
        `Task "${response.data.title}" successfully assigned to ${response.data.assignedUserName}.`
      )
      setForm(initialForm)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to assign task.')
    } finally {
      setSubmitting(false)
    }
  }

  const fieldClass =
    'w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-500'

  const labelClass =
    'mb-2 block text-sm font-semibold text-slate-300'

  return (
    <div className="min-h-screen space-y-7 bg-slate-950 p-6 text-white">

      {/* Header */}
      <div>
        <p className="text-sm font-semibold text-cyan-400">
          ADMIN WORKSPACE
        </p>
        <h1 className="mt-2 text-3xl font-bold">
          Assign New Task
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Create tasks and assign them to your team members.
        </p>
      </div>

      {/* Form */}
      <div className="max-w-4xl overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-xl">

        <div className="border-b border-slate-800 p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/10 text-2xl text-cyan-400">
              +
            </div>
            <div>
              <h2 className="text-xl font-bold">
                Create Team Task
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Enter task details below.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-6">

          {/* User */}
          <div>
            <label className={labelClass}>
              Assign To *
            </label>
            <select
              name="assignedUserId"
              value={form.assignedUserId}
              onChange={handleChange}
              required
              disabled={loadingUsers}
              className={fieldClass}
            >
              <option value="">
                {loadingUsers ? 'Loading users...' : 'Select team member'}
              </option>
              {users.map(user => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.email})
                </option>
              ))}
            </select>
            {!loadingUsers && users.length === 0 && (
              <p className="mt-2 text-xs text-amber-400">
                No regular users are registered yet.
              </p>
            )}
          </div>

          {/* Title */}
          <div>
            <label className={labelClass}>
              Task Title *
            </label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Complete Java Assignment"
              maxLength={200}
              required
              className={fieldClass}
            />
          </div>

          {/* Description */}
          <div>
            <label className={labelClass}>
              Description
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the task requirements..."
              maxLength={2000}
              rows={5}
              className={fieldClass}
            />
          </div>

          {/* Priority */}
          <div>
            <label className={labelClass}>
              Priority *
            </label>
            <select
              name="priority"
              value={form.priority}
              onChange={handleChange}
              className={fieldClass}
            >
              <option value="LOW">Low Priority</option>
              <option value="MEDIUM">Medium Priority</option>
              <option value="HIGH">High Priority</option>
            </select>
          </div>

          {/* Messages */}
          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
              {error}
            </div>
          )}

          {success && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-400">
              {success}
            </div>
          )}

          {/* Buttons */}
          <div className="flex flex-wrap gap-3 border-t border-slate-800 pt-5">
            <button
              type="submit"
              disabled={submitting || loadingUsers || users.length === 0}
              className="rounded-xl bg-cyan-500 px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? 'Assigning Task...' : 'Assign Task'}
            </button>

            <button
              type="button"
              onClick={() => {
                setForm(initialForm)
                setError('')
                setSuccess('')
              }}
              className="rounded-xl border border-slate-700 px-6 py-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-800"
            >
              Reset
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
    