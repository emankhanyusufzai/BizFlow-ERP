import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

const emptyForm = { name: '', phone: '', address: '' }

export default function Customers() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const [customers, setCustomers] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadCustomers = async () => {
    try {
      const res = await api.get('/customers')
      setCustomers(res.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Cannot load customers')
    }
  }

  useEffect(() => {
    loadCustomers()
  }, [])

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    try {
      if (editingId) {
        await api.put(`/customers/${editingId}`, form)
        setMessage('Customer updated')
      } else {
        await api.post('/customers', form)
        setMessage('Customer added')
      }
      setForm(emptyForm)
      setEditingId(null)
      loadCustomers()
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong')
    }
  }

  const handleEdit = (c) => {
    setEditingId(c.id)
    setForm({ name: c.name, phone: c.phone || '', address: c.address || '' })
    window.scrollTo(0, 0)
  }

  const handleCancel = () => {
    setEditingId(null)
    setForm(emptyForm)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this customer?')) return
    setError('')
    setMessage('')
    try {
      await api.delete(`/customers/${id}`)
      setMessage('Customer deleted')
      loadCustomers()
    } catch (err) {
      setError(err.response?.data?.message || 'Cannot delete customer')
    }
  }

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.phone || '').includes(search)
  )

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="text-teal fw-bold mb-0">Customers</h3>
          <small className="text-muted-2">Manage customer records</small>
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
        <h5 className="text-teal mb-3">
          {editingId ? 'Edit Customer' : 'Add New Customer'}
        </h5>
        <form onSubmit={handleSubmit}>
          <div className="row g-2">
            <div className="col-12 col-md-3">
              <input
                className="form-control"
                name="name"
                placeholder="Customer name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-12 col-md-3">
              <input
                className="form-control"
                name="phone"
                placeholder="Phone"
                value={form.phone}
                onChange={handleChange}
              />
            </div>
            <div className="col-12 col-md-4">
              <input
                className="form-control"
                name="address"
                placeholder="Address"
                value={form.address}
                onChange={handleChange}
              />
            </div>
            <div className="col-12 col-md-2 d-flex gap-2">
              <button className="btn btn-teal flex-grow-1">
                {editingId ? 'Update' : 'Add'}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn btn-outline-light"
                  onClick={handleCancel}
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        </form>
      </div>

      <input
        className="form-control mb-3"
        placeholder="Search by name or phone..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="table-responsive card-box p-0">
        <table className="table table-dark table-hover align-middle mb-0">
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Phone</th>
              <th>Address</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan="5" className="text-center text-muted-2 py-4">
                  No customers found
                </td>
              </tr>
            )}
            {filtered.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{c.name}</td>
                <td>{c.phone || '-'}</td>
                <td>{c.address || '-'}</td>
                <td>
                  <button
                    className="btn btn-sm btn-outline-info me-2"
                    onClick={() => handleEdit(c)}
                  >
                    Edit
                  </button>
                  {user.role === 'admin' && (
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDelete(c.id)}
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