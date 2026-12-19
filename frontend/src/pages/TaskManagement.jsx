
import { useCallback, useEffect, useState } from 'react'
import api from '../api.js'

const statuses = ['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE']
const priorities = ['HIGH', 'MEDIUM', 'LOW']

const inputClass =
  'w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400'

const buttonClass =
  'rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50'

function statusLabel(status) {
  return status?.replace('_', ' ') || 'TODO'
}

function statusColor(status) {
  const colors = {
    TODO: 'bg-slate-700 text-slate-200',
    IN_PROGRESS: 'bg-blue-500/15 text-blue-300',
    REVIEW: 'bg-amber-500/15 text-amber-300',
    DONE: 'bg-emerald-500/15 text-emerald-300',
  }
  return colors[status] || colors.TODO
}

function priorityColor(priority) {
  const colors = {
    HIGH: 'bg-rose-500/15 text-rose-300',
    MEDIUM: 'bg-amber-500/15 text-amber-300',
    LOW: 'bg-emerald-500/15 text-emerald-300',
  }
  return colors[priority] || colors.MEDIUM
}

export default function TaskManagement() {
  const [tasks, setTasks] = useState([])
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [userFilter, setUserFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [editingTask, setEditingTask] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const [taskResponse, userResponse] = await Promise.all([
        api.get('/admin/tasks'),
        api.get('/admin/users'),
      ])

      setTasks(Array.isArray(taskResponse.data) ? taskResponse.data : [])
      setUsers(
        (Array.isArray(userResponse.data) ? userResponse.data : []).filter(
          (user) => user.role === 'USER'
        )
      )
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load tasks.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const filteredTasks = tasks.filter((task) => {
    const searchText = search.toLowerCase()

    const matchesSearch =
      (task.title || '').toLowerCase().includes(searchText) ||
      (task.description || '').toLowerCase().includes(searchText) ||
      (task.assignedUserName || '').toLowerCase().includes(searchText)

    const matchesStatus = !statusFilter || task.status === statusFilter
    const matchesPriority = !priorityFilter || task.priority === priorityFilter
    const matchesUser = !userFilter || task.assignedUserId === userFilter

    return matchesSearch && matchesStatus && matchesPriority && matchesUser
  })

  const handleEdit = (task) => {
    setMessage('')
    setEditingTask({
      ...task,
      title: task.title || '',
      description: task.description || '',
      status: task.status || 'TODO',
      priority: task.priority || 'MEDIUM',
    })
  }

  const handleSave = async (event) => {
    event.preventDefault()

    if (!editingTask?.title.trim()) {
      setError('Task title is required.')
      return
    }

    try {
      setSaving(true)
      setError('')

      const payload = {
        title: editingTask.title.trim(),
        description: editingTask.description,
        status: editingTask.status,
        priority: editingTask.priority,
        assignedUserId: editingTask.assignedUserId,
      }

      const response = await api.put(
        `/admin/tasks/${editingTask.id}`,
        payload
      )

      setTasks((previous) =>
        previous.map((task) =>
          task.id === editingTask.id ? response.data : task
        )
      )

      setEditingTask(null)
      setMessage('Task updated successfully.')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (task) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${task.title}"?`
    )

    if (!confirmed) return

    try {
      setDeletingId(task.id)
      setError('')
      setMessage('')

      await api.delete(`/admin/tasks/${task.id}`)

      setTasks((previous) =>
        previous.filter((item) => item.id !== task.id)
      )

      setMessage('Task deleted successfully.')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete task.')
    } finally {
      setDeletingId(null)
    }
  }

  const clearFilters = () => {
    setSearch('')
    setStatusFilter('')
    setPriorityFilter('')
    setUserFilter('')
  }

  return (
    <div className="min-h-screen space-y-6 bg-slate-950 p-4 text-white sm:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-400">
            Admin Control Panel
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            Task Management
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Search, filter, update and manage all assigned tasks.
          </p>
        </div>

        <button onClick={fetchData} className={buttonClass}>
          ↻ Refresh Tasks
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Total Tasks', value: tasks.length },
          {
            label: 'To Do',
            value: tasks.filter((task) => task.status === 'TODO').length,
          },
          {
            label: 'In Progress',
            value: tasks.filter((task) => task.status === 'IN_PROGRESS').length,
          },
          {
            label: 'Completed',
            value: tasks.filter((task) => task.status === 'DONE').length,
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-lg shadow-black/10"
          >
            <p className="text-sm text-slate-400">{stat.label}</p>
            <p className="mt-3 text-3xl font-bold text-cyan-400">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Messages */}
      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
          {message}
        </div>
      )}

      {/* Filters */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Search & Filters</h2>
          <button
            onClick={clearFilters}
            className="text-sm font-semibold text-cyan-400 hover:text-cyan-300"
          >
            Clear Filters
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search task or user..."
            className={inputClass}
          />

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className={inputClass}
          >
            <option value="">All Statuses</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {statusLabel(status)}
              </option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(event) => setPriorityFilter(event.target.value)}
            className={inputClass}
          >
            <option value="">All Priorities</option>
            {priorities.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>

          <select
            value={userFilter}
            onChange={(event) => setUserFilter(event.target.value)}
            className={inputClass}
          >
            <option value="">All Users</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name || user.email}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Task Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 p-5">
          <div>
            <h2 className="text-lg font-bold">All Tasks</h2>
            <p className="mt-1 text-sm text-slate-400">
              Showing {filteredTasks.length} of {tasks.length} tasks
            </p>
          </div>
        </div>

        {loading ? (
          <div className="p-10 text-center text-slate-400">
            Loading tasks...
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="p-10 text-center text-slate-400">
            No tasks found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-950/70 text-xs uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-5 py-4">Task</th>
                  <th className="px-5 py-4">Assigned User</th>
                  <th className="px-5 py-4">Priority</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800">
                {filteredTasks.map((task) => (
                  <tr
                    key={task.id}
                    className="transition hover:bg-slate-800/40"
                  >
                    <td className="max-w-xs px-5 py-4">
                      <p className="truncate font-semibold text-white">
                        {task.title}
                      </p>
                      <p className="mt-1 truncate text-xs text-slate-500">
                        {task.description || 'No description'}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-slate-300">
                      {task.assignedUserName || 'Unassigned'}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${priorityColor(task.priority)}`}
                      >
                        {task.priority || 'MEDIUM'}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColor(task.status)}`}
                      >
                        {statusLabel(task.status)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleEdit(task)}
                          className="rounded-lg border border-cyan-500/30 px-3 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/10"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(task)}
                          disabled={deletingId === task.id}
                          className="rounded-lg border border-rose-500/30 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/10 disabled:opacity-50"
                        >
                          {deletingId === task.id ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Edit Modal */}
      {editingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4">
          <form
            onSubmit={handleSave}
            className="my-8 w-full max-w-xl space-y-5 rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
                  Admin Action
                </p>
                <h2 className="mt-1 text-xl font-bold">Edit Task</h2>
              </div>

              <button
                type="button"
                onClick={() => setEditingTask(null)}
                className="rounded-lg px-3 py-2 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Task Title
              </label>
              <input
                required
                value={editingTask.title}
                onChange={(event) =>
                  setEditingTask({
                    ...editingTask,
                    title: event.target.value,
                  })
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Description
              </label>
              <textarea
                rows="3"
                value={editingTask.description}
                onChange={(event) =>
                  setEditingTask({
                    ...editingTask,
                    description: event.target.value,
                  })
                }
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Status
                </label>
                <select
                  value={editingTask.status}
                  onChange={(event) =>
                    setEditingTask({
                      ...editingTask,
                      status: event.target.value,
                    })
                  }
                  className={inputClass}
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {statusLabel(status)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Priority
                </label>
                <select
                  value={editingTask.priority}
                  onChange={(event) =>
                    setEditingTask({
                      ...editingTask,
                      priority: event.target.value,
                    })
                  }
                  className={inputClass}
                >
                  {priorities.map((priority) => (
                    <option key={priority} value={priority}>
                      {priority}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Assigned User
              </label>
              <select
                value={editingTask.assignedUserId || ''}
                onChange={(event) =>
                  setEditingTask({
                    ...editingTask,
                    assignedUserId: event.target.value,
                  })
                }
                className={inputClass}
              >
                <option value="">Select User</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name || user.email}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setEditingTask(null)}
                className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </button>

              <button type="submit" disabled={saving} className={buttonClass}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
