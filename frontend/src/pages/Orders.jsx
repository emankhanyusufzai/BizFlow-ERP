import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

export default function Orders() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const [orders, setOrders] = useState([])
  const [customers, setCustomers] = useState([])
  const [form, setForm] = useState({ customer_id: '', total: '' })
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadData = async () => {
    try {
      const o = await api.get('/orders')
      const c = await api.get('/customers')
      setOrders(o.data)
      setCustomers(c.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Cannot load data')
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    try {
      await api.post('/orders', form)
      setMessage('Order created')
      setForm({ customer_id: '', total: '' })
      loadData()
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong')
    }
  }

  const toggleStatus = async (o) => {
    setError('')
    setMessage('')
    const next = o.status === 'pending' ? 'completed' : 'pending'
    try {
      await api.put(`/orders/${o.id}/status`, { status: next })
      setMessage('Order marked as ' + next)
      loadData()
    } catch (err) {
      setError(err.response?.data?.message || 'Cannot update status')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this order?')) return
    setError('')
    setMessage('')
    try {
      await api.delete(`/orders/${id}`)
      setMessage('Order deleted')
      loadData()
    } catch (err) {
      setError(err.response?.data?.message || 'Cannot delete order')
    }
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="text-teal fw-bold mb-0">Orders</h3>
          <small className="text-muted-2">Create and track customer orders</small>
        </div>
        <button
          className="btn btn-outline-light btn-sm"
          onClick={() => navigate('/dashboard')}
        >
          Back to Dashboard
        </button>
      </div>

      {error && <div className="alert alert-danger py-2">{error}</div>}
      {message && <div className="alert alert-success py-2">{message}</div>}

      <div className="card-box mb-4">
        <h5 className="text-teal mb-3">New Order</h5>
        <form onSubmit={handleSubmit}>
          <div className="row g-2">
            <div className="col-12 col-md-5">
              <select
                className="form-control"
                name="customer_id"
                value={form.customer_id}
                onChange={handleChange}
                required
              >
                <option value="">Select customer</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-12 col-md-4">
              <input
                className="form-control"
                type="number"
                min="0"
                step="0.01"
                name="total"
                placeholder="Order total"
                value={form.total}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-12 col-md-3">
              <button className="btn btn-teal w-100">Create Order</button>
            </div>
          </div>
        </form>
      </div>

      <div className="table-responsive card-box p-0">
        <table className="table table-dark table-hover align-middle mb-0">
          <thead>
            <tr>
              <th>#</th>
              <th>Customer</th>
              <th>Total</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 && (
              <tr>
                <td colSpan="6" className="text-center text-muted-2 py-4">
                  No orders yet
                </td>
              </tr>
            )}
            {orders.map((o) => (
              <tr key={o.id}>
                <td>{o.id}</td>
                <td>{o.customer_name || '-'}</td>
                <td>{Number(o.total).toFixed(2)}</td>
                <td>
                  {o.status === 'pending' ? (
                    <span className="badge bg-warning text-dark">Pending</span>
                  ) : (
                    <span className="badge bg-success">Completed</span>
                  )}
                </td>
                <td>{new Date(o.created_at).toLocaleDateString()}</td>
                <td>
                  <button
                    className="btn btn-sm btn-outline-info me-2"
                    onClick={() => toggleStatus(o)}
                  >
                    {o.status === 'pending' ? 'Mark completed' : 'Mark pending'}
                  </button>
                  {user.role === 'admin' && (
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDelete(o.id)}
                    >
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}