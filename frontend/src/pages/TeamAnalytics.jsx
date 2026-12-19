
import { useEffect, useState } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import api from '../api.js'

export default function TeamAnalytics() {
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await api.get('/admin/analytics/team')
        setAnalytics(response.data)
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load team analytics.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchAnalytics()
  }, [])

  const users = analytics?.users || []

  const totalTasks =
    analytics?.totalAssignedTasks ?? analytics?.totalTasks ?? 0

  const completedTasks = analytics?.completedTasks ?? 0
  const pendingTasks = analytics?.pendingTasks ?? 0
  const inProgressTasks = analytics?.inProgressTasks ?? 0
  const reviewTasks = analytics?.reviewTasks ?? 0

  const completion = totalTasks > 0
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0

  const stats = [
    {
      title: 'Total Assigned',
      value: totalTasks,
      color: 'text-cyan-400',
    },
    {
      title: 'Pending',
      value: pendingTasks,
      color: 'text-amber-400',
    },
    {
      title: 'In Progress',
      value: inProgressTasks,
      color: 'text-blue-400',
    },
    {
      title: 'Under Review',
      value: reviewTasks,
      color: 'text-purple-400',
    },
    {
      title: 'Completed',
      value: completedTasks,
      color: 'text-emerald-400',
    },
  ]

  const chartData = users.map(user => ({
    name: user.name,
    completed: Number(user.completionPercentage) || 0,
  }))

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 p-8 text-slate-400">
        Loading team analytics...
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 p-8 text-white">
        <h1 className="text-3xl font-bold">Team Analytics</h1>
        <p className="mt-4 text-red-400">{error}</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen space-y-7 bg-slate-950 p-6 text-white">

      {/* Heading */}
      <div>
        <p className="text-sm font-semibold text-cyan-400">
          ADMIN WORKSPACE
        </p>
        <h1 className="mt-2 text-3xl font-bold">
          Team Analytics
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Track team productivity, task completion and individual performance.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {stats.map(item => (
          <div
            key={item.title}
            className="rounded-xl border border-slate-800 bg-slate-900 p-5"
          >
            <p className="text-sm text-slate-400">{item.title}</p>
            <h2 className={`mt-3 text-3xl font-bold ${item.color}`}>
              {item.value}
            </h2>
          </div>
        ))}
      </div>

      {/* Overall Progress */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">
              Overall Team Completion
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Percentage of all assigned tasks completed
            </p>
          </div>

          <span className="text-3xl font-bold text-emerald-400">
            {completion}%
          </span>
        </div>

        <div className="mt-5 h-4 overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-500"
            style={{ width: `${completion}%` }}
          />
        </div>

        <div className="mt-3 flex justify-between text-xs text-slate-500">
          <span>{completedTasks} completed</span>
          <span>{totalTasks} total tasks</span>
        </div>
      </section>

      {/* Chart */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold">
            User-wise Completion Percentage
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Completed task percentage for each team member.
          </p>
        </div>

        {chartData.length === 0 ? (
          <div className="flex h-72 items-center justify-center text-slate-500">
            No team analytics available yet.
          </div>
        ) : (
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 20, left: 0, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#334155"
                />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  axisLine={{ stroke: '#475569' }}
                />
                <YAxis
                  domain={[0, 100]}
                  tickFormatter={value => `${value}%`}
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  axisLine={{ stroke: '#475569' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '10px',
                    color: '#fff',
                  }}
                  formatter={value => [`${value}%`, 'Completion']}
                />
                <Bar
                  dataKey="completed"
                  name="Completion"
                  fill="#06b6d4"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Team Performance Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
        <div className="border-b border-slate-800 p-5">
          <h2 className="text-xl font-semibold">
            Individual Team Performance
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Detailed task statistics for each team member.
          </p>
        </div>

        {users.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            No team members found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-800 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-5 py-4">User</th>
                  <th className="px-5 py-4">Total</th>
                  <th className="px-5 py-4">Pending</th>
                  <th className="px-5 py-4">In Progress</th>
                  <th className="px-5 py-4">Review</th>
                  <th className="px-5 py-4">Completed</th>
                  <th className="px-5 py-4">Progress</th>
                </tr>
              </thead>

              <tbody>
                {users.map(user => {
                  const percentage = Math.min(
                    100,
                    Math.max(0, Number(user.completionPercentage) || 0)
                  )

                  return (
                    <tr
                      key={user.userId}
                      className="border-t border-slate-800 transition hover:bg-slate-800/50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-white">
                          {user.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {user.email}
                        </p>
                      </td>

                      <td className="px-5 py-4 font-semibold text-white">
                        {user.totalTasks}
                      </td>

                      <td className="px-5 py-4 text-amber-400">
                        {user.pendingTasks}
                      </td>

                      <td className="px-5 py-4 text-blue-400">
                        {user.inProgressTasks}
                      </td>

                      <td className="px-5 py-4 text-purple-400">
                        {user.reviewTasks}
                      </td>

                      <td className="px-5 py-4 text-emerald-400">
                        {user.completedTasks}
                      </td>

                      <td className="min-w-44 px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
                            <div
                              className="h-full rounded-full bg-cyan-500"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-cyan-400">
                            {percentage}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
