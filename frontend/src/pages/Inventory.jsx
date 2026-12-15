import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

const emptyForm = {
  name: '',
  category: '',
  quantity: '',
  price: '',
  low_stock_limit: '10',
}

export default function Inventory() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const [products, setProducts] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadProducts = async () => {
    try {
      const res = await api.get('/inventory')
      setProducts(res.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Cannot load products')
    }
  }

  useEffect(() => {
    loadProducts()
  }, [])

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    try {
      if (editingId) {
        await api.put(`/inventory/${editingId}`, form)
        setMessage('Product updated')
      } else {
        await api.post('/inventory', form)
        setMessage('Product added')
      }
      setForm(emptyForm)
      setEditingId(null)
      loadProducts()
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong')
    }
  }

  const handleEdit = (p) => {
    setEditingId(p.id)
    setForm({
      name: p.name,
      category: p.category || '',
      quantity: String(p.quantity),
      price: String(p.price),
      low_stock_limit: String(p.low_stock_limit),
    })
    window.scrollTo(0, 0)
  }

  const handleCancel = () => {
    setEditingId(null)
    setForm(emptyForm)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return
    setError('')
    setMessage('')
    try {
      await api.delete(`/inventory/${id}`)
      setMessage('Product deleted')
      loadProducts()
    } catch (err) {
      setError(err.response?.data?.message || 'Cannot delete product')
    }
  }

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.category || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="text-teal fw-bold mb-0">Inventory</h3>
          <small className="text-muted-2">Manage products and stock</small>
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
          {editingId ? 'Edit Product' : 'Add New Product'}
        </h5>
        <form onSubmit={handleSubmit}>
          <div className="row g-2">
            <div className="col-12 col-md-3">
              <input
                className="form-control"
                name="name"
                placeholder="Product name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-12 col-md-2">
              <input
                className="form-control"
                name="category"
                placeholder="Category"
                value={form.category}
                onChange={handleChange}
              />
            </div>
            <div className="col-6 col-md-2">
              <input
                className="form-control"
                type="number"
                min="0"
                name="quantity"
                placeholder="Quantity"
                value={form.quantity}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-6 col-md-2">
              <input
                className="form-control"
                type="number"
                min="0"
                step="0.01"
                name="price"
                placeholder="Price"
                value={form.price}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-6 col-md-1">
              <input
                className="form-control"
                type="number"
                min="0"
                name="low_stock_limit"
                placeholder="Limit"
                title="Low stock limit"
                value={form.low_stock_limit}
                onChange={handleChange}
              />
            </div>
            <div className="col-6 col-md-2 d-flex gap-2">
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
        placeholder="Search by name or category..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="table-responsive card-box p-0">
        <table className="table table-dark table-hover align-middle mb-0">
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Category</th>
              <th>Quantity</th>
              <th>Price</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan="7" className="text-center text-muted-2 py-4">
                  No products found
                </td>
              </tr>
            )}
            {filtered.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.name}</td>
                <td>{p.category || '-'}</td>
                <td>{p.quantity}</td>
                <td>{Number(p.price).toFixed(2)}</td>
                <td>
                  {p.quantity <= p.low_stock_limit ? (
                    <span className="badge bg-danger">Low stock</span>
                  ) : (
                    <span className="badge bg-success">In stock</span>
                  )}
                </td>
                <td>
                  <button
                    className="btn btn-sm btn-outline-info me-2"
                    onClick={() => handleEdit(p)}
                  >
                    Edit
                  </button>
                  {user.role === 'admin' && (
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDelete(p.id)}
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