
import { useCallback, useEffect, useState } from 'react'
import api from '../api.js'

export default function UserManagement() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('ALL')

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/admin/users')
      setUsers(Array.isArray(response.data) ? response.data : [])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load users.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const filteredUsers = users.filter((user) => {
    const searchText = search.toLowerCase()

    const matchesSearch =
      (user.name || '').toLowerCase().includes(searchText) ||
      (user.email || '').toLowerCase().includes(searchText)

    const matchesRole =
      roleFilter === 'ALL' || user.role === roleFilter

    return matchesSearch && matchesRole
  })

  const adminCount = users.filter((user) => user.role === 'ADMIN').length
  const userCount = users.filter((user) => user.role === 'USER').length

  return (
    <div className="min-h-screen space-y-6 bg-slate-950 p-4 text-white sm:p-6">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-400">
            Admin Control Panel
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            User Management
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            View and monitor all registered users.
          </p>
        </div>

        <button
          onClick={fetchUsers}
          className="rounded-xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
        >
          ↻ Refresh Users
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Total Registered</p>
          <h2 className="mt-3 text-3xl font-bold text-cyan-400">
            {users.length}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Administrators</p>
          <h2 className="mt-3 text-3xl font-bold text-purple-400">
            {adminCount}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Regular Users</p>
          <h2 className="mt-3 text-3xl font-bold text-emerald-400">
            {userCount}
          </h2>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
          {error}
        </div>
      )}

      {/* Search and Filter */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Search Users</h2>

          <button
            onClick={() => {
              setSearch('')
              setRoleFilter('ALL')
            }}
            className="text-sm font-semibold text-cyan-400 hover:text-cyan-300"
          >
            Clear Filters
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or email..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400"
          />

          <select
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400"
          >
            <option value="ALL">All Roles</option>
            <option value="ADMIN">Admin</option>
            <option value="USER">User</option>
          </select>
        </div>
      </section>

      {/* Users Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">

        <div className="border-b border-slate-800 p-5">
          <h2 className="text-lg font-bold">Registered Users</h2>
          <p className="mt-1 text-sm text-slate-400">
            Showing {filteredUsers.length} of {users.length} users
          </p>
        </div>

        {loading ? (
          <div className="p-10 text-center text-slate-400">
            Loading users...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-10 text-center text-slate-400">
            No users found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">

              <thead className="bg-slate-950/70 text-xs uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-5 py-4">User</th>
                  <th className="px-5 py-4">Email Address</th>
                  <th className="px-5 py-4">Role</th>
                  <th className="px-5 py-4">Account Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800">
                {filteredUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="transition hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cyan-500/15 font-bold text-cyan-300">
                          {(user.name || user.email || 'U')
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <span className="font-semibold text-white">
                          {user.name || 'Unknown User'}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-slate-300">
                      {user.email || 'No email'}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          user.role === 'ADMIN'
                            ? 'bg-purple-500/15 text-purple-300'
                            : 'bg-cyan-500/15 text-cyan-300'
                        }`}
                      >
                        {user.role || 'USER'}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-300">
                        <span className="h-2 w-2 rounded-full bg-emerald-400" />
                        Registered
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}
      </section>
    </div>
  )
}
