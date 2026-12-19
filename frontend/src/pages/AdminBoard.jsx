
import { useCallback, useEffect, useState } from 'react'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import api from '../api.js'

const columns = [
  {
    id: 'TODO',
    title: 'To Do',
    color: 'border-slate-400',
    description: 'Tasks waiting to start',
    badge: 'bg-slate-700 text-slate-200',
  },
  {
    id: 'IN_PROGRESS',
    title: 'In Progress',
    color: 'border-blue-500',
    description: 'Currently working',
    badge: 'bg-blue-500/20 text-blue-300',
  },
  {
    id: 'REVIEW',
    title: 'Review',
    color: 'border-amber-500',
    description: 'Ready for review',
    badge: 'bg-amber-500/20 text-amber-300',
  },
  {
    id: 'DONE',
    title: 'Completed',
    color: 'border-emerald-500',
    description: 'Successfully finished',
    badge: 'bg-emerald-500/20 text-emerald-300',
  },
]

export default function AdminBoard() {
  const [tasks, setTasks] = useState([])
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [userId, setUserId] = useState('')
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updating, setUpdating] = useState(false)

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const params = {
        search: search || undefined,
        userId: userId || undefined,
        status: status || undefined,
        priority: priority || undefined,
      }

      const response = await api.get('/admin/tasks', { params })
      setTasks(response.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load team tasks')
    } finally {
      setLoading(false)
    }
  }, [search, userId, status, priority])

  const fetchUsers = useCallback(async () => {
    try {
      const response = await api.get('/admin/users')
      setUsers(response.data.filter(user => user.role === 'USER'))
    } catch (err) {
      console.error('Unable to load users:', err)
    }
  }, [])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const handleDragEnd = async (result) => {
    if (!result.destination) return

    const { draggableId, destination } = result
    const newStatus = destination.droppableId

    const task = tasks.find(item => item.id === draggableId)

    if (!task || task.status === newStatus) return

    const oldTasks = [...tasks]

    setTasks(current =>
      current.map(item =>
        item.id === draggableId
          ? { ...item, status: newStatus }
          : item
      )
    )

    try {
      setUpdating(true)

      await api.put(`/admin/tasks/${task.id}`, {
        title: task.title,
        description: task.description || '',
        priority: task.priority,
        status: newStatus,
        assignedUserId: task.assignedUserId,
      })

      await fetchTasks()
    } catch (err) {
      setTasks(oldTasks)
      setError(err.response?.data?.message || 'Unable to update task status')
    } finally {
      setUpdating(false)
    }
  }

  const clearFilters = () => {
    setSearch('')
    setUserId('')
    setStatus('')
    setPriority('')
  }

  const totalTasks = tasks.length
  const completedTasks = tasks.filter(task => task.status === 'DONE').length

  const inputStyle =
    'w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-500'

  return (
    <div className="min-h-screen space-y-7 bg-slate-950 p-6 text-white">

      {/* Page Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-cyan-400">
            ADMIN WORKSPACE
          </p>
          <h1 className="mt-2 text-3xl font-bold text-white">
            Team Kanban Board
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Monitor and manage tasks assigned to your team.
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 px-6 py-4">
          <p className="text-sm text-slate-400">Team Tasks</p>
          <p className="mt-2 text-3xl font-bold text-cyan-400">
            {totalTasks}
          </p>
          <p className="mt-1 text-xs text-emerald-400">
            {completedTasks} completed
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <h2 className="mb-5 text-lg font-semibold text-white">
          Search and Filter Tasks
        </h2>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search task title..."
            className={inputStyle}
          />

          <select
            value={userId}
            onChange={e => setUserId(e.target.value)}
            className={inputStyle}
          >
            <option value="">All Users</option>
            {users.map(user => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={e => setStatus(e.target.value)}
            className={inputStyle}
          >
            <option value="">All Statuses</option>
            {columns.map(column => (
              <option key={column.id} value={column.id}>
                {column.title}
              </option>
            ))}
          </select>

          <select
            value={priority}
            onChange={e => setPriority(e.target.value)}
            className={inputStyle}
          >
            <option value="">All Priorities</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>

          <button
            onClick={clearFilters}
            className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-700"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {updating && (
        <p className="text-sm font-medium text-cyan-400">
          Updating task status...
        </p>
      )}

      {/* Kanban Board */}
      {loading ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-10 text-center text-slate-400">
          Loading team tasks...
        </div>
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="grid items-start gap-5 md:grid-cols-2 xl:grid-cols-4">
            {columns.map(column => {
              const columnTasks = tasks.filter(
                task => task.status === column.id
              )

              return (
                <div
                  key={column.id}
                  className={`min-h-[420px] rounded-2xl border border-slate-800 border-t-4 ${column.color} bg-slate-900 p-3`}
                >
                  <div className="mb-4 flex items-center justify-between px-2 pt-2">
                    <div>
                      <h2 className="font-bold text-white">
                        {column.title}
                      </h2>
                      <p className="mt-1 text-xs text-slate-400">
                        {column.description}
                      </p>
                    </div>

                    <span className={`rounded-lg px-3 py-1 text-sm font-bold ${column.badge}`}>
                      {columnTasks.length}
                    </span>
                  </div>

                  <Droppable droppableId={column.id}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`min-h-[300px] space-y-3 rounded-xl p-1 transition ${
                          snapshot.isDraggingOver
                            ? 'bg-cyan-500/10'
                            : ''
                        }`}
                      >
                        {columnTasks.map((task, index) => (
                          <Draggable
                            key={task.id}
                            draggableId={task.id}
                            index={index}
                          >
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`rounded-xl border border-slate-700 bg-slate-950 p-4 transition ${
                                  snapshot.isDragging
                                    ? 'border-cyan-500 shadow-xl shadow-cyan-500/10'
                                    : 'hover:border-slate-600'
                                }`}
                              >
                                <h3 className="font-semibold text-white">
                                  {task.title}
                                </h3>

                                {task.description && (
                                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                                    {task.description}
                                  </p>
                                )}

                                <div className="mt-4">
                                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                    task.priority === 'HIGH'
                                      ? 'bg-red-500/20 text-red-300'
                                      : task.priority === 'MEDIUM'
                                        ? 'bg-amber-500/20 text-amber-300'
                                        : 'bg-emerald-500/20 text-emerald-300'
                                  }`}>
                                    {task.priority} Priority
                                  </span>
                                </div>

                                <div className="mt-4 border-t border-slate-800 pt-3">
                                  <p className="text-xs text-slate-500">
                                    Assigned To
                                  </p>
                                  <p className="mt-1 text-sm font-semibold text-slate-200">
                                    {task.assignedUserName || 'Unknown User'}
                                  </p>
                                  <p className="mt-1 break-all text-xs text-slate-500">
                                    {task.assignedUserEmail}
                                  </p>
                                </div>

                                <p className="mt-3 text-xs text-slate-500">
                                  Created:{' '}
                                  {task.createdAt
                                    ? new Date(task.createdAt).toLocaleDateString()
                                    : 'N/A'}
                                </p>
                              </div>
                            )}
                          </Draggable>
                        ))}

                        {provided.placeholder}

                        {columnTasks.length === 0 && (
                          <div className="rounded-xl border border-dashed border-slate-700 p-8 text-center text-sm text-slate-500">
                            Drop tasks here
                          </div>
                        )}
                      </div>
                    )}
                  </Droppable>
                </div>
              )
            })}
          </div>
        </DragDropContext>
      )}
    </div>
  )
}
