import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Inventory from './pages/Inventory'
import Customers from './pages/Customers'
import Orders from './pages/Orders'
import Production from './pages/Production'
import Reports from './pages/Reports'

function PrivateRoute({ children }) {
  return localStorage.getItem('token') ? children : <Navigate to="/login" />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/dashboard"
        element={<PrivateRoute><Dashboard /></PrivateRoute>}
      />
      <Route
        path="/inventory"
        element={<PrivateRoute><Inventory /></PrivateRoute>}
      />
      <Route
        path="/customers"
        element={<PrivateRoute><Customers /></PrivateRoute>}
      />
      <Route
        path="/orders"
        element={<PrivateRoute><Orders /></PrivateRoute>}
      />
      <Route
        path="/production"
        element={<PrivateRoute><Production /></PrivateRoute>}
      />
      <Route
        path="/reports"
        element={<PrivateRoute><Reports /></PrivateRoute>}
      />
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  )
}