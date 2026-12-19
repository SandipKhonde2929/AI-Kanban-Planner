
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext.jsx'

export default function Navbar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const isAdmin = user?.role === 'ADMIN'

  const adminLinks = [
    {
      to: '/admin',
      label: 'Admin Overview',
      icon: '⚙',
      end: true
    },
    {
      to: '/admin/board',
      label: 'Team Kanban Board',
      icon: '▦',
      end: true
    },
    {
      to: '/admin/analytics',
      label: 'Team Analytics',
      icon: '▥',
      end: true
    },
    {
      to: '/admin/assign',
      label: 'Assign New Task',
      icon: '＋',
      end: true
    },
    {
      to: '/admin/tasks',
      label: 'Task Management',
      icon: '☷',
      end: true
    },
    {
      to: '/admin/users',
      label: 'User Management',
      icon: '♙',
      end: true
    }
  ]

  const userLinks = [
    {
      to: '/',
      label: 'Kanban Board',
      icon: '▦',
      end: true
    },
    {
      to: '/dashboard',
      label: 'Sprint Analytics',
      icon: '▥',
      end: true
    }
  ]

  const links = isAdmin ? adminLinks : userLinks

  const currentPage =
    links.find(link =>
      link.end
        ? location.pathname === link.to
        : location.pathname.startsWith(link.to)
    )?.label || 'Dashboard'

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r border-slate-800 bg-slate-900 lg:flex">

        {/* Logo */}
        <div className="border-b border-slate-800 px-6 py-6">
          <h1 className="text-2xl font-bold text-cyan-400">
            AI Kanban
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Project Management Platform
          </p>
        </div>

        {/* User Profile */}
        <div className="border-b border-slate-800 p-5">
          <div className="flex items-center gap-3">

            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-xl font-bold text-cyan-400">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>

            <div className="min-w-0">
              <p className="truncate font-bold text-white">
                {user?.name || 'User'}
              </p>

              <p className="truncate text-sm text-slate-400">
                {user?.email || ''}
              </p>

              <span className={`mt-1 inline-block rounded-full px-2.5 py-1 text-xs font-medium ${
                isAdmin
                  ? 'bg-purple-500/20 text-purple-300'
                  : 'bg-cyan-500/20 text-cyan-300'
              }`}>
                {isAdmin ? 'ADMIN' : 'USER'}
              </span>
            </div>

          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2 overflow-y-auto p-4">

          <p className="mb-4 px-3 text-xs font-bold uppercase tracking-wider text-slate-500">
            Navigation
          </p>

          {links.map(link => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `flex items-center gap-4 rounded-xl px-4 py-4 text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-500/30'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <span className="w-5 text-center text-lg">
                {link.icon}
              </span>

              <span>{link.label}</span>
            </NavLink>
          ))}

        </nav>

        {/* Logout */}
        <div className="border-t border-slate-800 p-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-4 rounded-xl px-4 py-4 text-sm font-semibold text-red-400 transition hover:bg-red-500/10"
          >
            <span className="text-lg">↪</span>
            Logout
          </button>

          <p className="mt-4 text-center text-xs text-slate-600">
            AI Kanban Planner © 2026
          </p>
        </div>

      </aside>

      {/* Desktop Top Header */}
      <header className="fixed left-72 right-0 top-0 z-30 hidden h-[86px] items-center justify-between border-b border-slate-800 bg-slate-950 px-8 lg:flex">

        <div>
          <h2 className="text-2xl font-bold text-white">
            {currentPage}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {isAdmin
              ? 'Manage your team and projects'
              : 'Manage your tasks and productivity'}
          </p>
        </div>

        <div className="flex items-center gap-5">
          <span className="text-sm text-slate-400">
            Welcome, {user?.name || 'User'}
          </span>

          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-cyan-500/20 font-bold text-cyan-400">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
        </div>

      </header>

      {/* Mobile Header */}
      <header className="fixed left-0 right-0 top-0 z-40 flex h-16 items-center justify-between border-b border-slate-800 bg-slate-950 px-4 lg:hidden">

        <div>
          <h1 className="text-lg font-bold text-cyan-400">
            AI Kanban
          </h1>
          <p className="text-xs text-slate-500">
            {isAdmin ? 'Admin Panel' : 'User Workspace'}
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="rounded-lg bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-400"
        >
          Logout
        </button>

      </header>

      {/* Mobile Navigation */}
      <nav className="fixed left-0 right-0 top-16 z-30 flex gap-2 overflow-x-auto border-b border-slate-800 bg-slate-900 p-3 lg:hidden">

        {links.map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              `shrink-0 whitespace-nowrap rounded-lg px-3 py-2.5 text-xs font-semibold transition ${
                isActive
                  ? 'bg-cyan-500/20 text-cyan-300'
                  : 'bg-slate-800 text-slate-400'
              }`
            }
          >
            {link.icon} {link.label}
          </NavLink>
        ))}

      </nav>
    </>
  )
}
