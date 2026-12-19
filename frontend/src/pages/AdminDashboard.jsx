
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api.js'

export default function AdminDashboard() {
  const [users, setUsers] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        setLoading(true)
        setError('')

        const [usersResponse, analyticsResponse] = await Promise.all([
          api.get('/admin/users'),
          api.get('/admin/analytics/team'),
        ])

        setUsers(usersResponse.data || [])
        setAnalytics(analyticsResponse.data)
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load admin overview.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchOverview()
  }, [])

  const totalTasks = analytics?.totalAssignedTasks ?? analytics?.totalTasks ?? 0
  const completedTasks = analytics?.completedTasks ?? 0
  const pendingTasks = analytics?.pendingTasks ?? 0
  const inProgressTasks = analytics?.inProgressTasks ?? 0
  const reviewTasks = analytics?.reviewTasks ?? 0

  const completion = totalTasks > 0
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0

  const stats = [
    {
      title: 'Total Users',
      value: users.length,
      color: 'text-cyan-400',
    },
    {
      title: 'Regular Users',
      value: users.filter(user => user.role === 'USER').length,
      color: 'text-blue-400',
    },
    {
      title: 'Total Tasks',
      value: totalTasks,
      color: 'text-purple-400',
    },
    {
      title: 'Completed Tasks',
      value: completedTasks,
      color: 'text-emerald-400',
    },
  ]

  const quickActions = [
    {
      title: 'Team Kanban Board',
      description: "View and track your team's tasks.",
      path: '/admin/board',
      color: 'text-cyan-400',
    },
    {
      title: 'Team Analytics',
      description: 'Analyze team performance and progress.',
      path: '/admin/analytics',
      color: 'text-purple-400',
    },
    {
      title: 'Assign New Task',
      description: 'Create and assign tasks to team members.',
      path: '/admin/assign',
      color: 'text-emerald-400',
    },
    {
      title: 'Task Management',
      description: 'Search, edit and delete team tasks.',
      path: '/admin/tasks',
      color: 'text-amber-400',
    },
    {
      title: 'User Management',
      description: 'View all registered users.',
      path: '/admin/users',
      color: 'text-blue-400',
    },
  ]

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 p-8 text-white">
        Loading Admin Overview...
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 p-8 text-white">
        <h1 className="text-3xl font-bold">Admin Overview</h1>
        <p className="mt-4 text-red-400">{error}</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="mb-8">
        <p className="text-sm font-semibold text-cyan-400">ADMIN PANEL</p>
        <h1 className="mt-2 text-3xl font-bold">Admin Overview</h1>
        <p className="mt-2 text-slate-400">
          Monitor users, tasks and overall team performance.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(stat => (
          <div
            key={stat.title}
            className="rounded-xl border border-slate-800 bg-slate-900 p-6"
          >
            <p className="text-sm text-slate-400">{stat.title}</p>
            <h2 className={`mt-3 text-3xl font-bold ${stat.color}`}>
              {stat.value}
            </h2>
          </div>
        ))}
      </div>

      {/* Team Progress */}
      <section className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Team Progress</h2>
            <p className="mt-1 text-sm text-slate-400">
              Overall team task completion
            </p>
          </div>

          <span className="text-2xl font-bold text-emerald-400">
            {completion}%
          </span>
        </div>

        <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all"
            style={{ width: `${completion}%` }}
          />
        </div>

        <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-4">
          {[
            { title: 'Pending', value: pendingTasks, color: 'text-amber-400' },
            { title: 'In Progress', value: inProgressTasks, color: 'text-blue-400' },
            { title: 'Under Review', value: reviewTasks, color: 'text-purple-400' },
            { title: 'Completed', value: completedTasks, color: 'text-emerald-400' },
          ].map(item => (
            <div key={item.title}>
              <p className="text-sm text-slate-400">{item.title}</p>
              <p className={`mt-2 text-2xl font-bold ${item.color}`}>
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Quick Actions */}
      <section className="mt-8">
        <h2 className="mb-5 text-xl font-semibold">Quick Actions</h2>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {quickActions.map(action => (
            <Link
              key={action.path}
              to={action.path}
              className="rounded-xl border border-slate-800 bg-slate-900 p-5 transition hover:-translate-y-1 hover:border-cyan-500"
            >
              <h3 className={`font-semibold ${action.color}`}>
                {action.title}
              </h3>
              <p className="mt-2 text-sm text-slate-400">
                {action.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Registered Users */}
      <section className="mt-8 overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-800 p-5">
          <h2 className="text-xl font-semibold">Registered Users</h2>
          <Link
            to="/admin/users"
            className="text-sm font-semibold text-cyan-400 hover:text-cyan-300"
          >
            View All
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-800 text-sm text-slate-300">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Role</th>
              </tr>
            </thead>

            <tbody>
              {users.slice(0, 5).map((user, index) => (
                <tr
                  key={user.id || user._id || index}
                  className="border-t border-slate-800"
                >
                  <td className="p-4 font-medium">
                    {user.name || 'N/A'}
                  </td>
                  <td className="p-4 text-slate-300">
                    {user.email || 'N/A'}
                  </td>
                  <td className="p-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        user.role === 'ADMIN'
                          ? 'bg-purple-500/20 text-purple-300'
                          : 'bg-blue-500/20 text-blue-300'
                      }`}
                    >
                      {user.role || 'USER'}
                    </span>
                  </td>
                </tr>
              ))}

              {users.length === 0 && (
                <tr>
                  <td colSpan="3" className="p-5 text-center text-slate-400">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
