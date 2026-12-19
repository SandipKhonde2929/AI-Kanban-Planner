
import { useEffect, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import api, { errorMessage } from '../api.js'
import { formatMinutes } from '../components/TaskCard.jsx'

const STATUS = [
  {
    key: 'TODO',
    label: 'To Do',
    color: '#94a3b8',
  },
  {
    key: 'IN_PROGRESS',
    label: 'In Progress',
    color: '#6366f1',
  },
  {
    key: 'REVIEW',
    label: 'Review',
    color: '#f59e0b',
  },
  {
    key: 'DONE',
    label: 'Completed',
    color: '#10b981',
  },
]

const LABELS = Object.fromEntries(
  STATUS.map((s) => [s.key, s.label])
)

function Metric({ label, value, icon, description, color }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {label}
          </p>

          <p className="mt-3 text-2xl font-bold tracking-tight text-slate-800">
            {value}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${color}`}
        >
          {icon}
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-400">
        {description}
      </p>
    </div>
  )
}

function Panel({ title, subtitle, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="font-bold text-slate-800">
          {title}
        </h2>

        {subtitle && (
          <p className="mt-1 text-xs text-slate-400">
            {subtitle}
          </p>
        )}
      </div>

      {children}
    </section>
  )
}

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    api
      .get('/analytics')
      .then((r) => {
        if (active) setData(r.data)
      })
      .catch((e) => {
        if (active) setError(errorMessage(e))
      })

    return () => {
      active = false
    }
  }, [])

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
      >
        {error}
      </div>
    )
  }

  if (!data) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <p className="text-sm text-slate-500">
          Loading analytics...
        </p>
      </div>
    )
  }

  const totalTasks = data.totalTasks || 0
  const completedTasks = data.completedTasks || 0
  const totalTime = data.totalTimeSpent || 0

  if (totalTasks === 0) {
    return (
      <div className="space-y-6">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            Workspace Overview
          </p>

          <h1 className="mt-1 text-3xl font-bold text-slate-800">
            Sprint Analytics
          </h1>
        </div>

        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <div className="mb-4 text-5xl">📊</div>

          <h2 className="text-lg font-bold text-slate-800">
            No analytics data yet
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Add a few tasks to your Kanban Board to see your productivity analytics here.
          </p>
        </div>
      </div>
    )
  }

  const pieData = STATUS.map((s) => ({
    name: s.label,
    value: data.tasksByStatus?.[s.key] || 0,
    color: s.color,
  }))

  const perDay = (data.completedPerDay || []).map((d) => ({
    day: d.date.slice(5),
    count: d.count,
  }))

  const topTime = (data.topTimeTasks || []).map((t) => ({
    title:
      t.title.length > 24
        ? t.title.slice(0, 23) + '...'
        : t.title,
    minutes: t.minutes,
  }))

 // Calculate bottleneck from current task counts.
// Completed tasks are excluded.
const activeStatuses = STATUS.filter(
  (s) => s.key !== 'DONE'
)

const bottleneckStatus = activeStatuses.reduce(
  (max, current) => {
    const currentCount = data.tasksByStatus?.[current.key] || 0
    const maxCount = data.tasksByStatus?.[max.key] || 0

    return currentCount > maxCount ? current : max
  }
)

const bottleneck =
  activeStatuses.every(
    (s) => (data.tasksByStatus?.[s.key] || 0) === 0
  )
    ? 'None'
    : bottleneckStatus.label
  const completionRate = Math.round(
    (completedTasks / totalTasks) * 100
  )

  return (
    <div className="space-y-7">

      {/* Heading */}
      <div>
        <p className="text-sm font-medium text-indigo-600">
          Workspace Overview
        </p>

        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-800 md:text-3xl">
          Sprint Analytics
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Track your productivity and understand your team's progress.
        </p>
      </div>

      {/* Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <Metric
          label="Total Tasks"
          value={totalTasks}
          icon="▦"
          description="All tasks in your workspace"
          color="bg-indigo-50 text-indigo-600"
        />

        <Metric
          label="Completed Tasks"
          value={completedTasks}
          icon="✓"
          description={`${completionRate}% completion rate`}
          color="bg-emerald-50 text-emerald-600"
        />

        <Metric
          label="Time Spent"
          value={formatMinutes(totalTime)}
          icon="◷"
          description="Total tracked working time"
          color="bg-amber-50 text-amber-600"
        />

        <Metric
          label="Bottleneck"
          value={bottleneck}
          icon="⚡"
          description="Current workflow bottleneck"
          color="bg-rose-50 text-rose-600"
        />
      </div>

      {/* Progress Overview */}
      <Panel
        title="Overall Completion"
        subtitle="Percentage of tasks successfully completed"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-3xl font-bold text-slate-800">
              {completionRate}%
            </p>

            <p className="mt-1 text-xs text-slate-400">
              {completedTasks} of {totalTasks} tasks completed
            </p>
          </div>

          <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
            {completionRate === 100 ? 'All completed' : 'In progress'}
          </span>
        </div>

        <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-500"
            style={{ width: `${completionRate}%` }}
          />
        </div>
      </Panel>

      {/* Charts */}
      <div className="grid gap-5 xl:grid-cols-2">

        {/* Pie Chart */}
        <Panel
          title="Tasks by Status"
          subtitle="Distribution of tasks across workflow stages"
        >
          <div className="mb-2 flex flex-wrap gap-4">
            {pieData.map((p) => (
              <span
                key={p.name}
                className="flex items-center gap-2 text-xs text-slate-500"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: p.color }}
                />

                {p.name}: {p.value}
              </span>
            ))}
          </div>

          <div className="relative h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="58%"
                  outerRadius="82%"
                  paddingAngle={3}
                >
                  {pieData.map((p) => (
                    <Cell key={p.name} fill={p.color} />
                  ))}
                </Pie>

                <Tooltip />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <p className="text-3xl font-bold text-slate-800">
                {totalTasks}
              </p>

              <p className="text-xs text-slate-400">
                Total Tasks
              </p>
            </div>
          </div>
        </Panel>

        {/* Bar Chart */}
        <Panel
          title="Weekly Productivity"
          subtitle="Tasks completed during the last 7 days"
        >
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={perDay}
                margin={{ top: 10, right: 10, left: -15, bottom: 5 }}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="#eef0f5"
                  strokeDasharray="4 4"
                />

                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  cursor={{ fill: '#f5f3ff' }}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                  }}
                />

                <Bar
                  dataKey="count"
                  name="Completed Tasks"
                  fill="#6366f1"
                  radius={[7, 7, 0, 0]}
                  maxBarSize={38}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      {/* Time Tracking Chart */}
      <Panel
        title="Time Distribution"
        subtitle="Top 5 tasks based on tracked working time"
      >
        {topTime.length === 0 ? (
          <div className="rounded-xl bg-slate-50 p-8 text-center">
            <p className="text-sm text-slate-500">
              No time tracking data available yet.
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Use the +15m button on your task cards to track time.
            </p>
          </div>
        ) : (
          <div style={{ height: Math.max(topTime.length * 55, 220) }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topTime}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 15, bottom: 5 }}
              >
                <CartesianGrid
                  horizontal={false}
                  stroke="#eef0f5"
                  strokeDasharray="4 4"
                />

                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  type="category"
                  dataKey="title"
                  width={150}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                  }}
                />

                <Bar
                  dataKey="minutes"
                  name="Minutes"
                  fill="#6366f1"
                  radius={[0, 7, 7, 0]}
                  maxBarSize={25}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Panel>
    </div>
  )
}
