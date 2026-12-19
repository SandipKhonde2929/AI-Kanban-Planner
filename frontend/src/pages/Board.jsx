
import { useCallback, useEffect, useRef, useState } from 'react'
import { DragDropContext, Droppable } from '@hello-pangea/dnd'
import api, { errorMessage } from '../api.js'
import TaskCard from '../components/TaskCard.jsx'

const COLUMNS = [
  {
    id: 'TODO',
    label: 'To Do',
    subtitle: 'Tasks waiting to start',
    color: 'bg-slate-400',
    badge: 'bg-slate-100 text-slate-600',
  },
  {
    id: 'IN_PROGRESS',
    label: 'In Progress',
    subtitle: 'Currently working',
    color: 'bg-indigo-500',
    badge: 'bg-indigo-100 text-indigo-700',
  },
  {
    id: 'REVIEW',
    label: 'Review',
    subtitle: 'Ready for review',
    color: 'bg-amber-500',
    badge: 'bg-amber-100 text-amber-700',
  },
  {
    id: 'DONE',
    label: 'Completed',
    subtitle: 'Successfully finished',
    color: 'bg-emerald-500',
    badge: 'bg-emerald-100 text-emerald-700',
  },
]

const GOAL_STORAGE_KEY = 'kanban-ai-goal'

export default function Board() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Restore the previous AI goal when returning to Board.
  const [goal, setGoal] = useState(
    () => sessionStorage.getItem(GOAL_STORAGE_KEY) || ''
  )

  const [aiLoading, setAiLoading] = useState(false)

  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState('MEDIUM')

  const pollCount = useRef(0)

  // Save AI goal whenever it changes.
  useEffect(() => {
    if (goal.trim()) {
      sessionStorage.setItem(GOAL_STORAGE_KEY, goal)
    } else {
      sessionStorage.removeItem(GOAL_STORAGE_KEY)
    }
  }, [goal])

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/tasks')
      setTasks(data)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

 
  // Load tasks and automatically refresh every 10 seconds.

  // Load tasks and automatically refresh every 10 seconds.
  useEffect(() => {
    load()

    const intervalId = setInterval(() => {
      load()
    }, 10000)

    return () => {
      clearInterval(intervalId)
    }
  }, [load])


  // Poll for AI summary after a task reaches Done.
  useEffect(() => {
    const waiting = tasks.some(
      (t) => t.status === 'DONE' && !t.summary
    )

    if (!waiting) {
      pollCount.current = 0
      return
    }

    if (pollCount.current >= 5) return

    const id = setTimeout(() => {
      pollCount.current += 1
      load()
    }, 4000)

    return () => clearTimeout(id)
  }, [tasks, load])

  const replaceTask = (updated) => {
    setTasks((ts) =>
      ts.map((t) => (t.id === updated.id ? updated : t))
    )
  }

  const removeTask = (id) => {
    setTasks((ts) => ts.filter((t) => t.id !== id))
  }

  // Drag and Drop
  const onDragEnd = async ({ destination, source, draggableId }) => {
    if (!destination) return

    if (destination.droppableId === source.droppableId) return

    const newStatus = destination.droppableId
    const previous = tasks

    setTasks((ts) =>
      ts.map((t) =>
        t.id === draggableId
          ? { ...t, status: newStatus }
          : t
      )
    )

    pollCount.current = 0

    try {
      const { data } = await api.patch(
        `/tasks/${draggableId}/status`,
        null,
        { params: { status: newStatus } }
      )

      replaceTask(data)
    } catch (err) {
      setTasks(previous)
      setError(errorMessage(err))
    }
  }

  // Add single task manually.
  const addTask = async (e) => {
    e.preventDefault()

    if (!title.trim()) return

    setError('')

    try {
      const { data } = await api.post('/tasks', {
        title: title.trim(),
        priority,
      })

      setTasks((ts) => [...ts, data])
      setTitle('')
      setPriority('MEDIUM')
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  // AI Task Breakdown.
  const breakDown = async (e) => {
    e.preventDefault()

    const currentGoal = goal.trim()

    if (!currentGoal || aiLoading) return

    setError('')
    setAiLoading(true)

    try {
      const { data } = await api.post('/ai/breakdown', {
        goal: currentGoal,
      })

      if (!Array.isArray(data) || data.length === 0) {
        throw new Error('AI did not generate any tasks. Please try again.')
      }

      setTasks((ts) => [...ts, ...data])

      // Clear the saved goal only after successful generation.
      setGoal('')
      sessionStorage.removeItem(GOAL_STORAGE_KEY)

    } catch (err) {
      // Keep the goal if AI request fails.
      setError(errorMessage(err))
    } finally {
      setAiLoading(false)
    }
  }

  const totalTasks = tasks.length

  const completedTasks = tasks.filter(
    (t) => t.status === 'DONE'
  ).length

  const completion = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0

  return (
    <div className="space-y-7">

      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            Workspace Overview
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-800 md:text-3xl">
            My Kanban Board
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Organize your work and track your productivity.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <p className="text-xs text-slate-500">
            Overall Progress
          </p>

          <div className="mt-1 flex items-center gap-3">
            <p className="text-xl font-bold text-slate-800">
              {completion}%
            </p>

            <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-indigo-500 transition-all"
                style={{ width: `${completion}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* AI and Manual Task Forms */}
      <section className="grid gap-4 xl:grid-cols-2">

        {/* AI Breakdown */}
        <form
          onSubmit={breakDown}
          className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white p-5 shadow-sm"
        >
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-xl text-white">
              ✨
            </div>

            <div>
              <h2 className="font-bold text-slate-800">
                AI Task Breakdown
              </h2>

              <p className="text-xs text-slate-500">
                Convert your goal into actionable tasks
              </p>
            </div>
          </div>

          <label className="mb-2 block text-xs font-semibold text-slate-600">
            Enter your project goal
          </label>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="e.g. Build a user login system"
              aria-label="Goal for AI breakdown"
              maxLength={500}
              disabled={aiLoading}
            />

            <button
              type="submit"
              disabled={aiLoading || !goal.trim()}
              className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {aiLoading ? 'Generating...' : '✨ Generate'}
            </button>
          </div>

          <p className="mt-2 text-xs text-slate-400">
            Your goal is saved while you navigate between pages.
          </p>
        </form>

        {/* Manual Task */}
        <form
          onSubmit={addTask}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-xl text-emerald-600">
              +
            </div>

            <div>
              <h2 className="font-bold text-slate-800">
                Create New Task
              </h2>

              <p className="text-xs text-slate-500">
                Add an individual task manually
              </p>
            </div>
          </div>

          <label className="mb-2 block text-xs font-semibold text-slate-600">
            Task title
          </label>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter task title..."
              aria-label="Task title"
              maxLength={200}
            />

            <select
              className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-indigo-400"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              aria-label="Priority"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>

            <button
              type="submit"
              disabled={!title.trim()}
              className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              + Add Task
            </button>
          </div>
        </form>
      </section>

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError('')}
            aria-label="Dismiss error"
            className="px-2 text-lg"
          >
            ×
          </button>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm text-slate-500">
            Loading your Kanban board...
          </p>
        </div>
      ) : (
        <>
          {/* Board Summary */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Task Workflow
              </h2>

              <p className="text-xs text-slate-500">
                Drag and drop tasks to update their status.
              </p>
            </div>

            <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
              {totalTasks} Total Tasks
            </span>
          </div>

          {/* Empty State */}
          {tasks.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <div className="mb-3 text-4xl">📋</div>

              <h3 className="font-bold text-slate-800">
                Your board is empty
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Create a task manually or use AI to break down your goal.
              </p>
            </div>
          )}

          {/* Kanban Board */}
          <DragDropContext onDragEnd={onDragEnd}>
            <div className="grid items-start gap-5 sm:grid-cols-2 xl:grid-cols-4">

              {COLUMNS.map((col) => {
                const items = tasks.filter(
                  (t) => t.status === col.id
                )

                return (
                  <section
                    key={col.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-[#eef0f6]"
                  >
                    {/* Column Header */}
                    <div className={`h-1.5 ${col.color}`} />

                    <div className="flex items-center justify-between px-4 pb-1 pt-4">
                      <div>
                        <h3 className="text-sm font-bold text-slate-800">
                          {col.label}
                        </h3>

                        <p className="mt-1 text-[11px] text-slate-500">
                          {col.subtitle}
                        </p>
                      </div>

                      <span
                        className={`flex h-7 min-w-7 items-center justify-center rounded-lg px-2 text-xs font-bold ${col.badge}`}
                      >
                        {items.length}
                      </span>
                    </div>

                    {/* Droppable Area */}
                    <Droppable droppableId={col.id}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.droppableProps}
                          className={`min-h-[300px] space-y-3 px-3 pb-3 pt-3 transition-colors ${
                            snapshot.isDraggingOver
                              ? 'bg-indigo-100/70'
                              : ''
                          }`}
                        >
                          {items.length === 0 && (
                            <div className="rounded-xl border border-dashed border-slate-300/80 py-8 text-center">
                              <p className="text-xs text-slate-400">
                                Drop tasks here
                              </p>
                            </div>
                          )}

                          {items.map((task, index) => (
                            <TaskCard
                              key={task.id}
                              task={task}
                              index={index}
                              onChange={replaceTask}
                              onDelete={removeTask}
                              onError={setError}
                            />
                          ))}

                          {provided.placeholder}
                        </div>
                      )}
                    </Droppable>
                  </section>
                )
              })}
            </div>
          </DragDropContext>
        </>
      )}
    </div>
  )
}
