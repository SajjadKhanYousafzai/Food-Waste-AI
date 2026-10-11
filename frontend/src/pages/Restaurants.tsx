import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Pencil, Trash2, Search, UtensilsCrossed } from 'lucide-react'
import { supabase, Restaurant } from '../lib/supabase'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { dataStore } from '../lib/dataStore'
import toast from 'react-hot-toast'

const schema = z.object({
  name:        z.string().min(2, 'Name is required'),
  city:        z.string().min(1, 'City is required'),
  region:      z.string().min(1, 'Region is required'),
  center_type: z.enum(['TYPE_A', 'TYPE_B', 'TYPE_C']),
  op_area:     z.coerce.number().positive(),
  status:      z.enum(['active', 'inactive']),
  manager:     z.string().min(2, 'Manager name is required'),
  phone:       z.string().min(7, 'Phone is required'),
  email:       z.string().email('Valid email required'),
})
type FormData = z.infer<typeof schema>

function RestaurantModal({
  restaurant, onClose,
}: { restaurant?: Restaurant | null; onClose: () => void }) {
  const qc = useQueryClient()
  const isEdit = !!restaurant

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
    defaultValues: restaurant ? {
      name: restaurant.name, city: restaurant.city, region: restaurant.region,
      center_type: restaurant.center_type, op_area: restaurant.op_area,
      status: restaurant.status, manager: restaurant.manager,
      phone: restaurant.phone, email: restaurant.email,
    } : { status: 'active', center_type: 'TYPE_A' },
  })

  const mutation = useMutation({
    mutationFn: async (data: FormData) => {
      if (isEdit) {
        return dataStore.updateRestaurant(restaurant!.id, data)
      }
      return dataStore.addRestaurant(data)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['restaurants'] })
      toast.success(isEdit ? 'Restaurant updated!' : 'Restaurant added!')
      onClose()
    },
    onError: () => toast.error('Something went wrong'),
  })

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-lg">
        <div className="modal-header">
          <h2>{isEdit ? '✏️ Edit Restaurant' : '➕ Add Restaurant'}</h2>
          <button className="btn btn-ghost btn-sm btn-icon" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit((d: any) => mutation.mutate(d))}>
          <div className="modal-body">
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Restaurant Name</label>
                <input className="form-input" placeholder="e.g. Downtown Grill" {...register('name')} />
                {errors.name && <span className="form-error">{errors.name.message}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Manager</label>
                <input className="form-input" placeholder="John Doe" {...register('manager')} />
                {errors.manager && <span className="form-error">{errors.manager.message}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">City</label>
                <input className="form-input" placeholder="Karachi" {...register('city')} />
                {errors.city && <span className="form-error">{errors.city.message}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Region</label>
                <input className="form-input" placeholder="South" {...register('region')} />
                {errors.region && <span className="form-error">{errors.region.message}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Type</label>
                <select className="form-select" {...register('center_type')}>
                  <option value="TYPE_A">TYPE_A</option>
                  <option value="TYPE_B">TYPE_B</option>
                  <option value="TYPE_C">TYPE_C</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Operating Area (m²)</label>
                <input className="form-input" type="number" step="0.1" placeholder="4.0" {...register('op_area')} />
                {errors.op_area && <span className="form-error">{errors.op_area.message}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-input" placeholder="+92 300 1234567" {...register('phone')} />
                {errors.phone && <span className="form-error">{errors.phone.message}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" type="email" placeholder="info@restaurant.com" {...register('email')} />
                {errors.email && <span className="form-error">{errors.email.message}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-select" {...register('status')}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
              {mutation.isPending ? <span className="spinner" /> : (isEdit ? 'Save Changes' : 'Add Restaurant')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Restaurants() {
  const qc = useQueryClient()
  const [search, setSearch]       = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing]     = useState<Restaurant | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['restaurants'],
    queryFn: () => dataStore.getRestaurants(),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => dataStore.deleteRestaurant(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['restaurants'] }); toast.success('Deleted') },
    onError: () => toast.error('Delete failed'),
  })

  const list = (data ?? []).filter((r: Restaurant) =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.city.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="page-content">
      <div className="page-header">
        <h1>Restaurants</h1>
        <p>Manage all restaurant locations and their details</p>
      </div>

      <div className="table-toolbar">
        <div className="search-input-wrap">
          <Search />
          <input className="form-input" placeholder="Search by name or city…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setShowModal(true) }}>
          <Plus /> Add Restaurant
        </button>
      </div>

      <div className="table-container">
        {isLoading ? (
          <div className="empty-state"><div className="spinner" style={{ width: 32, height: 32 }} /></div>
        ) : list.length === 0 ? (
          <div className="empty-state">
            <UtensilsCrossed />
            <h3>No restaurants found</h3>
            <p>Add your first restaurant to get started</p>
          </div>
        ) : (
          <table>
            <thead><tr>
              <th>Name</th><th>City</th><th>Region</th><th>Type</th>
              <th>Area</th><th>Manager</th><th>Status</th><th>Actions</th>
            </tr></thead>
            <tbody>
              {list.map((r: Restaurant) => (
                <tr key={r.id}>
                  <td><strong style={{ color: 'var(--text-primary)' }}>{r.name}</strong></td>
                  <td>{r.city}</td>
                  <td>{r.region}</td>
                  <td><span className={`badge badge-${r.center_type === 'TYPE_A' ? 'purple' : r.center_type === 'TYPE_B' ? 'blue' : 'cyan'}`}>{r.center_type}</span></td>
                  <td>{r.op_area} m²</td>
                  <td>{r.manager}</td>
                  <td><span className={`badge ${r.status === 'active' ? 'badge-green' : 'badge-red'}`}>{r.status}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button className="btn btn-ghost btn-sm btn-icon" onClick={() => { setEditing(r); setShowModal(true) }} title="Edit"><Pencil style={{ width: 14 }} /></button>
                      <button className="btn btn-danger btn-sm btn-icon" onClick={() => { if (confirm(`Delete ${r.name}?`)) deleteMutation.mutate(r.id) }} title="Delete"><Trash2 style={{ width: 14 }} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && <RestaurantModal restaurant={editing} onClose={() => setShowModal(false)} />}
    </div>
  )
}
