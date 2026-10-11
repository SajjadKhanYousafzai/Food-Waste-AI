import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Pencil, Trash2, Search, ShoppingCart } from 'lucide-react'
import { supabase, Order } from '../lib/supabase'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { dataStore } from '../lib/dataStore'
import toast from 'react-hot-toast'

const schema = z.object({
  restaurant_id:   z.string().min(1, 'Select a restaurant'),
  date:            z.string().min(1, 'Date required'),
  food_prepared_kg:z.coerce.number().positive(),
  food_sold_kg:    z.coerce.number().nonnegative(),
  food_waste_kg:   z.coerce.number().nonnegative(),
  num_orders:      z.coerce.number().positive(),
  revenue:         z.coerce.number().nonnegative(),
  notes:           z.string().optional().default(''),
})
type FormData = z.infer<typeof schema>

function OrderModal({ order, restaurants, onClose }: { order?: Order | null; restaurants: any[]; onClose: () => void }) {
  const qc = useQueryClient()
  const isEdit = !!order

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
    defaultValues: order ?? { date: new Date().toISOString().slice(0, 10) },
  })

  const mutation = useMutation({
    mutationFn: async (data: FormData) => {
      if (isEdit) return dataStore.updateOrder(order!.id, data)
      return dataStore.addOrder(data)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['orders'] })
      toast.success(isEdit ? 'Order updated!' : 'Order added!')
      onClose()
    },
    onError: () => toast.error('Error saving order'),
  })

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-lg">
        <div className="modal-header">
          <h2>{isEdit ? '✏️ Edit Order' : '➕ Add Order Record'}</h2>
          <button className="btn btn-ghost btn-sm btn-icon" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit((d: any) => mutation.mutate(d))}>
          <div className="modal-body">
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Restaurant</label>
                <select className="form-select" {...register('restaurant_id')}>
                  <option value="">Select…</option>
                  {restaurants.map((r: any) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
                {errors.restaurant_id && <span className="form-error">{errors.restaurant_id.message}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Date</label>
                <input className="form-input" type="date" {...register('date')} />
                {errors.date && <span className="form-error">{errors.date.message}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Food Prepared (kg)</label>
                <input className="form-input" type="number" step="0.01" {...register('food_prepared_kg')} />
                {errors.food_prepared_kg && <span className="form-error">{errors.food_prepared_kg.message}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Food Sold (kg)</label>
                <input className="form-input" type="number" step="0.01" {...register('food_sold_kg')} />
                {errors.food_sold_kg && <span className="form-error">{errors.food_sold_kg.message}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Food Waste (kg)</label>
                <input className="form-input" type="number" step="0.01" {...register('food_waste_kg')} />
                {errors.food_waste_kg && <span className="form-error">{errors.food_waste_kg.message}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Number of Orders</label>
                <input className="form-input" type="number" {...register('num_orders')} />
                {errors.num_orders && <span className="form-error">{errors.num_orders.message}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Revenue ($)</label>
                <input className="form-input" type="number" step="0.01" {...register('revenue')} />
                {errors.revenue && <span className="form-error">{errors.revenue.message}</span>}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Notes</label>
              <textarea className="form-textarea" placeholder="Optional notes…" {...register('notes')} />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
              {mutation.isPending ? <span className="spinner" /> : (isEdit ? 'Save' : 'Add Order')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Orders() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Order | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: () => dataStore.getOrders(),
  })
  const { data: restaurants } = useQuery({
    queryKey: ['restaurants'],
    queryFn: () => dataStore.getRestaurants(),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => dataStore.deleteOrder(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['orders'] }); toast.success('Deleted') },
    onError: () => toast.error('Delete failed'),
  })

  const list = (data ?? []).filter((o: any) =>
    o.restaurants?.name?.toLowerCase().includes(search.toLowerCase()) ||
    o.date?.includes(search)
  )

  const totalRevenue   = list.reduce((s: number, o: any) => s + (o.revenue ?? 0), 0)
  const totalWaste     = list.reduce((s: number, o: any) => s + (o.food_waste_kg ?? 0), 0)
  const wasteRatio     = list.reduce((s: number, o: any) => s + (o.food_prepared_kg ?? 0), 0)

  return (
    <div className="page-content">
      <div className="page-header">
        <h1>Orders & Sales</h1>
        <p>Record and review daily food sales and waste data</p>
      </div>

      <div className="grid-4" style={{ marginBottom: '24px' }}>
        <div className="stat-card">
          <div className="stat-icon blue"><ShoppingCart /></div>
          <div className="stat-label">Total Records</div>
          <div className="stat-value">{list.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green"><ShoppingCart /></div>
          <div className="stat-label">Total Revenue</div>
          <div className="stat-value"><span style={{ fontSize: 16 }}>$</span>{totalRevenue.toFixed(0)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon amber"><ShoppingCart /></div>
          <div className="stat-label">Total Waste</div>
          <div className="stat-value">{totalWaste.toFixed(1)}<span style={{ fontSize: 14, color: 'var(--text-muted)' }}>kg</span></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red"><ShoppingCart /></div>
          <div className="stat-label">Waste Rate</div>
          <div className="stat-value">
            {wasteRatio > 0 ? ((totalWaste / wasteRatio) * 100).toFixed(1) : '0'}<span style={{ fontSize: 16 }}>%</span>
          </div>
        </div>
      </div>

      <div className="table-toolbar">
        <div className="search-input-wrap">
          <Search />
          <input className="form-input" placeholder="Search by restaurant or date…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setShowModal(true) }}>
          <Plus /> Add Record
        </button>
      </div>

      <div className="table-container">
        {isLoading ? (
          <div className="empty-state"><div className="spinner" style={{ width: 32, height: 32 }} /></div>
        ) : list.length === 0 ? (
          <div className="empty-state">
            <ShoppingCart />
            <h3>No order records</h3>
            <p>Add your first daily sales record to track food waste</p>
          </div>
        ) : (
          <table>
            <thead><tr>
              <th>Date</th><th>Restaurant</th><th>Orders</th>
              <th>Prepared</th><th>Sold</th><th>Waste</th>
              <th>Waste %</th><th>Revenue</th><th>Actions</th>
            </tr></thead>
            <tbody>
              {list.map((o: any) => {
                const wPct = o.food_prepared_kg > 0
                  ? ((o.food_waste_kg / o.food_prepared_kg) * 100).toFixed(1)
                  : '0'
                const wNum = parseFloat(wPct)
                return (
                  <tr key={o.id}>
                    <td>{o.date}</td>
                    <td><strong style={{ color: 'var(--text-primary)' }}>{o.restaurants?.name ?? '—'}</strong></td>
                    <td>{o.num_orders}</td>
                    <td>{o.food_prepared_kg} kg</td>
                    <td style={{ color: 'var(--green-400)' }}>{o.food_sold_kg} kg</td>
                    <td style={{ color: o.food_waste_kg > 20 ? 'var(--red-400)' : 'var(--amber-400)' }}>
                      {o.food_waste_kg} kg
                    </td>
                    <td>
                      <span className={`badge ${wNum < 10 ? 'badge-green' : wNum < 20 ? 'badge-amber' : 'badge-red'}`}>
                        {wPct}%
                      </span>
                    </td>
                    <td style={{ color: 'var(--cyan-400)' }}>${o.revenue?.toFixed(2)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button className="btn btn-ghost btn-sm btn-icon" onClick={() => { setEditing(o); setShowModal(true) }}><Pencil style={{ width: 14 }} /></button>
                        <button className="btn btn-danger btn-sm btn-icon" onClick={() => { if (confirm('Delete this record?')) deleteMutation.mutate(o.id) }}><Trash2 style={{ width: 14 }} /></button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {showModal && <OrderModal order={editing} restaurants={restaurants ?? []} onClose={() => setShowModal(false)} />}
    </div>
  )
}
