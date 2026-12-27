import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

function Stat({ title, value }) {
  return (
    <div className="col-6 col-lg-3">
      <div className="card-box text-center">
        <div className="text-muted-2">{title}</div>
        <div className="h3 text-teal fw-bold mb-0">{value}</div>
      </div>
    </div>
  )
}

export default function Reports() {
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/reports')
      .then((res) => setData(res.data))
      .catch((err) =>
        setError(err.response?.data?.message || 'Cannot load reports')
      )
  }, [])

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="text-teal fw-bold mb-0">Reports</h3>
          <small className="text-muted-2">
            Inventory, orders and production summary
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
      {!data && !error && <p className="text-muted-2">Loading...</p>}

      {data && (
        <>
          <h5 className="text-teal mb-3">Inventory Report</h5>
          <div className="row g-3 mb-3">
            <Stat title="Total Products" value={data.inventory.totalProducts} />
            <Stat
              title="Stock Value"
              value={data.inventory.stockValue.toFixed(2)}
            />
            <Stat title="Low-Stock Items" value={data.inventory.lowStock.length} />
          </div>
          <div className="table-responsive card-box p-0 mb-4">
            <table className="table table-dark table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Low-stock product</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Limit</th>
                </tr>
              </thead>
              <tbody>
                {data.inventory.lowStock.length === 0 && (
                  <tr>
                    <td colSpan="4" className="text-center text-muted-2 py-3">
                      No low-stock items
                    </td>
                  </tr>
                )}
                {data.inventory.lowStock.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>{p.category || '-'}</td>
                    <td>
                      <span className="badge bg-danger">{p.quantity}</span>
                    </td>
                    <td>{p.low_stock_limit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h5 className="text-teal mb-3">Orders Report</h5>
          <div className="row g-3 mb-3">
            <Stat title="Total Orders" value={data.orders.total} />
            <Stat title="Pending" value={data.orders.pending} />
            <Stat title="Completed" value={data.orders.completed} />
            <Stat title="Sales (completed)" value={data.orders.sales.toFixed(2)} />
          </div>
          <div className="table-responsive card-box p-0 mb-4">
            <table className="table table-dark table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Customer</th>
                  <th>Status</th>
                  <th>Total</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {data.orders.recent.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center text-muted-2 py-3">
                      No orders yet
                    </td>
                  </tr>
                )}
                {data.orders.recent.map((o) => (
                  <tr key={o.id}>
                    <td>{o.id}</td>
                    <td>{o.customer_name || '-'}</td>
                    <td>
                      <span
                        className={`badge ${
                          o.status === 'completed' ? 'bg-success' : 'bg-secondary'
                        }`}
                      >
                        {o.status}
                      </span>
                    </td>
                    <td>{Number(o.total).toFixed(2)}</td>
                    <td>{new Date(o.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h5 className="text-teal mb-3">Production Report</h5>
          <div className="row g-3">
            <Stat
              title="Pending"
              value={`${data.production.pending.count} (${data.production.pending.qty} units)`}
            />
            <Stat
              title="In progress"
              value={`${data.production.in_progress.count} (${data.production.in_progress.qty} units)`}
            />
            <Stat
              title="Completed"
              value={`${data.production.completed.count} (${data.production.completed.qty} units)`}
            />
          </div>
        </>
      )}
    </div>
  )
}