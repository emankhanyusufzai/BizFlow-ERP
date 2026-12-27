import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

const emptyForm = { product_id: '', quantity: '', notes: '' }

const statusLabel = {
  pending: 'Pending',
  in_progress: 'In progress',
  completed: 'Completed',
}

const statusBadge = {
  pending: 'bg-secondary',
  in_progress: 'bg-warning text-dark',
  completed: 'bg-success',
}

export default function Production() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const [orders, setOrders] = useState([])
  const [products, setProducts] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadAll = async () => {
    try {
      const [o, p] = await Promise.all([
        api.get('/production'),
        api.get('/inventory'),
      ])
      setOrders(o.data)
      setProducts(p.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Cannot load data')
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    try {
      await api.post('/production', form)
      setMessage('Production order created')
      setForm(emptyForm)
      loadAll()
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong')
    }
  }

  const changeStatus = async (id, status) => {
    setError('')
    setMessage('')
    try {
      await api.put(`/production/${id}/status`, { status })
      setMessage('Status updated')
      loadAll()
    } catch (err) {
      setError(err.response?.data?.message || 'Cannot update status')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this production order?')) return
    setError('')
    setMessage('')
    try {
      await api.delete(`/production/${id}`)
      setMessage('Production order deleted')
      loadAll()
    } catch (err) {
      setError(err.response?.data?.message || 'Cannot delete')
    }
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="text-teal fw-bold mb-0">Production</h3>
          <small className="text-muted-2">
            Completed orders add stock to the product automatically
          </small>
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
        <h5 className="text-teal mb-3">New Production Order</h5>
        <form onSubmit={handleSubmit}>
          <div className="row g-2">
            <div className="col-12 col-md-4">
              <select
                className="form-control"
                name="product_id"
                value={form.product_id}
                onChange={handleChange}
                required
              >
                <option value="">Select product</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (stock: {p.quantity})
                  </option>
                ))}
              </select>
            </div>
            <div className="col-6 col-md-2">
              <input
                className="form-control"
                type="number"
                min="1"
                name="quantity"
                placeholder="Quantity"
                value={form.quantity}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-6 col-md-4">
              <input
                className="form-control"
                name="notes"
                placeholder="Notes (optional)"
                value={form.notes}
                onChange={handleChange}
              />
            </div>
            <div className="col-12 col-md-2">
              <button className="btn btn-teal w-100">Create</button>
            </div>
          </div>
        </form>
      </div>

      <div className="table-responsive card-box p-0">
        <table className="table table-dark table-hover align-middle mb-0">
          <thead>
            <tr>
              <th>#</th>
              <th>Product</th>
              <th>Quantity</th>
              <th>Notes</th>
              <th>Status</th>
              <th>Change status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 && (
              <tr>
                <td colSpan="7" className="text-center text-muted-2 py-4">
                  No production orders yet
                </td>
              </tr>
            )}
            {orders.map((o) => (
              <tr key={o.id}>
                <td>{o.id}</td>
                <td>{o.product_name || '-'}</td>
                <td>{o.quantity}</td>
                <td>{o.notes || '-'}</td>
                <td>
                  <span className={`badge ${statusBadge[o.status]}`}>
                    {statusLabel[o.status]}
                  </span>
                </td>
                <td>
                  <select
                    className="form-control form-control-sm"
                    value={o.status}
                    onChange={(e) => changeStatus(o.id, e.target.value)}
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </td>
                <td>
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