
import { Draggable } from '@hello-pangea/dnd'
import api, { errorMessage } from '../api.js'

const PRIORITY_STYLE = {
  HIGH: 'bg-rose-50 text-rose-700 ring-1 ring-rose-100',
  MEDIUM: 'bg-amber-50 text-amber-700 ring-1 ring-amber-100',
  LOW: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100',
}

export function formatMinutes(m) {
  if (!m) return '0 min'

  const h = Math.floor(m / 60)
  const r = m % 60

  if (h === 0) return `${r} min`
  return r === 0 ? `${h} h` : `${h} h ${r} min`
}

export default function TaskCard({
  task,
  index,
  onChange,
  onDelete,
  onError,
}) {
  const subTasks = task.subTasks || []
  const done = subTasks.filter((s) => s.completed).length

  const call = async (request) => {
    try {
      const { data } = await request()
      onChange(data)
    } catch (err) {
      onError(errorMessage(err))
    }
  }

  const toggleSub = (subId) =>
    call(() => api.patch(`/tasks/${task.id}/subtasks/${subId}/toggle`))

  const addTime = (minutes) =>
    call(() =>
      api.patch(`/tasks/${task.id}/time`, null, {
        params: { minutes },
      })
    )

  const remove = async () => {
    if (!window.confirm(`Delete "${task.title}"?`)) return

    try {
      await api.delete(`/tasks/${task.id}`)
      onDelete(task.id)
    } catch (err) {
      onError(errorMessage(err))
    }
  }

  const priorityStyle =
    PRIORITY_STYLE[task.priority] || PRIORITY_STYLE.MEDIUM

  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <article
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`group rounded-xl border bg-white p-4 text-sm transition-all duration-200 ${
            snapshot.isDragging
              ? 'rotate-1 border-indigo-400 shadow-xl'
              : 'border-slate-200 shadow-sm hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md'
          }`}
        >
          {/* Card Header */}
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-semibold leading-snug text-slate-800">
              {task.title}
            </h3>

            <button
              onClick={remove}
              aria-label={`Delete ${task.title}`}
              className="rounded-lg px-2 py-1 text-lg leading-none text-slate-400 opacity-100 transition hover:bg-rose-50 hover:text-rose-600 md:opacity-0 md:group-hover:opacity-100"
            >
              ×
            </button>
          </div>

          {/* Description */}
          {task.description && (
            <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-500">
              {task.description}
            </p>
          )}

          {/* Subtasks */}
          {subTasks.length > 0 && (
            <div className="mt-4 rounded-xl bg-slate-50 p-3">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-600">
                  Subtasks
                </p>

                <span className="text-xs font-medium text-indigo-600">
                  {done}/{subTasks.length}
                </span>
              </div>

              {/* Progress bar */}
              <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-indigo-500 transition-all"
                  style={{
                    width: `${(done / subTasks.length) * 100}%`,
                  }}
                />
              </div>

              <ul className="space-y-2">
                {subTasks.map((s) => (
                  <li key={s.id}>
                    <label className="flex cursor-pointer items-start gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={s.completed}
                        onChange={() => toggleSub(s.id)}
                        className="mt-0.5 h-3.5 w-3.5 accent-indigo-600"
                      />

                      <span
                        className={
                          s.completed
                            ? 'text-slate-400 line-through'
                            : 'text-slate-600'
                        }
                      >
                        {s.title}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Card Footer */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${priorityStyle}`}
            >
              {task.priority
                ? task.priority.charAt(0) +
                  task.priority.slice(1).toLowerCase()
                : 'Medium'}{' '}
              Priority
            </span>

           <div className="flex items-center gap-2">
  <span className="text-xs font-medium text-slate-500">
    ◷ {formatMinutes(task.timeSpent)}
  </span>

  {task.status !== 'DONE' && (
    <button
      onClick={() => addTime(15)}
      className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold text-indigo-600 transition hover:border-indigo-200 hover:bg-indigo-50"
      aria-label="Add 15 minutes"
    >
      +15m
    </button>
  )}
</div>
          </div>

          {/* AI Summary */}
          {task.status === 'DONE' && (
            <div className="mt-3 rounded-xl border border-emerald-100 bg-emerald-50/70 p-3">
              <p className="mb-1 text-xs font-bold text-emerald-800">
                ✨ AI Summary
              </p>

              {task.summary ? (
                <p className="text-xs leading-relaxed text-emerald-700">
                  {task.summary}
                </p>
              ) : (
                <p className="text-xs text-emerald-600">
                  Summary is being written…
                </p>
              )}
            </div>
          )}
        </article>
      )}
    </Draggable>
  )
}
