import { useNavigate } from 'react-router-dom'

export default function Dashboard() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  const stats = [
    { title: 'Total Products', value: 0 },
    { title: 'Low-Stock Items', value: 0 },
    { title: 'Pending Orders', value: 0 },
    { title: 'Total Customers', value: 0 },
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
        {stats.map((s) => (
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
        <p className="text-muted-2 mb-0">
          Inventory, Customers, Orders, Production and Reports will be added here.
        </p>
      </div>
    </div>
  )
}