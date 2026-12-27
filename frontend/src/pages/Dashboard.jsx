import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

export default function Dashboard() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const [stats, setStats] = useState({
    products: 0,
    lowStock: 0,
    pendingOrders: 0,
    customers: 0,
  })

  useEffect(() => {
    api
      .get('/stats')
      .then((res) => setStats(res.data))
      .catch(() => {})
  }, [])

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  const cards = [
    { title: 'Total Products', value: stats.products },
    { title: 'Low-Stock Items', value: stats.lowStock },
    { title: 'Pending Orders', value: stats.pendingOrders },
    { title: 'Total Customers', value: stats.customers },
  ]

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="text-teal fw-bold mb-0">BizFlow Dashboard</h3>
          <small className="text-muted-2">
            Welcome, {user.name} ({user.role})
          </small>
        </div>
        <button className="btn btn-teal" onClick={logout}>Logout</button>
      </div>

      <div className="row g-3">
        {cards.map((s) => (
          <div className="col-12 col-sm-6 col-lg-3" key={s.title}>
            <div className="card-box text-center">
              <div className="text-muted-2">{s.title}</div>
              <div className="display-6 text-teal fw-bold">{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="card-box mt-4">
        <h5 className="text-teal">Modules</h5>
        <div className="d-flex flex-wrap gap-2 mb-2">
          <button className="btn btn-teal" onClick={() => navigate('/inventory')}>
            Inventory
          </button>
          <button className="btn btn-teal" onClick={() => navigate('/customers')}>
            Customers
          </button>
          <button className="btn btn-teal" onClick={() => navigate('/orders')}>
            Orders
          </button>
          <button className="btn btn-teal" onClick={() => navigate('/production')}>
            Production
          </button>
          <button className="btn btn-teal" onClick={() => navigate('/reports')}>
            Reports
          </button>
        </div>
      </div>
    </div>
  )
}