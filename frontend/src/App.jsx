```jsx
import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './AuthContext.jsx'

import Navbar from './components/Navbar.jsx'

import AuthPage from './pages/AuthPage.jsx'
import Board from './pages/Board.jsx'
import Dashboard from './pages/Dashboard.jsx'

import AdminDashboard from './pages/AdminDashboard.jsx'
import AdminBoard from './pages/AdminBoard.jsx'
import TeamAnalytics from './pages/TeamAnalytics.jsx'
import AssignTask from './pages/AssignTask.jsx'
import TaskManagement from './pages/TaskManagement.jsx'
import UserManagement from './pages/UserManagement.jsx'

// User protection
function Protected({ children }) {
  const { user } = useAuth()

  if (!user) return <Navigate to="/login" replace />

  if (user.role === 'ADMIN') {
    return <Navigate to="/admin" replace />
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50 px-4 pb-10 pt-32 text-slate-800 lg:ml-72 lg:px-8 lg:pt-24">
        {children}
      </main>
    </>
  )
}

// Admin protection
function AdminProtected({ children }) {
  const { user } = useAuth()

  if (!user) return <Navigate to="/login" replace />

  if (user.role !== 'ADMIN') {
    return <Navigate to="/" replace />
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-950 pb-10 pt-32 text-white lg:ml-72 lg:pt-[86px]">
        {children}
      </main>
    </>
  )
}

export default function App() {
  const { user } = useAuth()

  const defaultRoute =
    user?.role === 'ADMIN'
      ? '/admin'
      : user
        ? '/'
        : '/login'

  return (
    <Routes>
      {/* Authentication */}
      <Route
        path="/login"
        element={
          user
            ? <Navigate to={defaultRoute} replace />
            : <AuthPage mode="login" />
        }
      />

      <Route
        path="/register"
        element={
          user
            ? <Navigate to={defaultRoute} replace />
            : <AuthPage mode="register" />
        }
      />

      {/* User Pages */}
      <Route
        path="/"
        element={
          <Protected>
            <Board />
          </Protected>
        }
      />

      <Route
        path="/dashboard"
        element={
          <Protected>
            <Dashboard />
          </Protected>
        }
      />

      {/* Admin Pages */}
      <Route
        path="/admin"
        element={
          <AdminProtected>
            <AdminDashboard />
          </AdminProtected>
        }
      />

      <Route
        path="/admin/board"
        element={
          <AdminProtected>
            <AdminBoard />
          </AdminProtected>
        }
      />

      <Route
        path="/admin/analytics"
        element={
          <AdminProtected>
            <TeamAnalytics />
          </AdminProtected>
        }
      />

      <Route
        path="/admin/assign"
        element={
          <AdminProtected>
            <AssignTask />
          </AdminProtected>
        }
      />

      <Route
        path="/admin/tasks"
        element={
          <AdminProtected>
            <TaskManagement />
          </AdminProtected>
        }
      />

      <Route
        path="/admin/users"
        element={
          <AdminProtected>
            <UserManagement />
          </AdminProtected>
        }
      />

      {/* Unknown Routes */}
      <Route
        path="*"
        element={<Navigate to={defaultRoute} replace />}
      />
    </Routes>
  )
}
  export default App
```