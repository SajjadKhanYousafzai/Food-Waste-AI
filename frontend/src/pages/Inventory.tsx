import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Pencil, Trash2, Search, Package } from 'lucide-react'
import { supabase, InventoryItem } from '../lib/supabase'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { dataStore } from '../lib/dataStore'
import toast from 'react-hot-toast'

const schema = z.object({
  restaurant_id: z.string().min(1, 'Select a restaurant'),
  item_name:     z.string().min(2, 'Item name required'),
  category:      z.string().min(1, 'Category required'),
  quantity_kg:   z.coerce.number().positive('Must be positive'),
  unit_cost:     z.coerce.number().positive('Must be positive'),
  date:          z.string().min(1, 'Date required'),
  notes:         z.string().optional().default(''),
})
type FormData = z.infer<typeof schema>

function InventoryModal({
  item, restaurants, onClose,
}: { item?: InventoryItem | null; restaurants: any[]; onClose: () => void }) {
  const qc = useQueryClient()
  const isEdit = !!item

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
    defaultValues: item ?? { date: new Date().toISOString().slice(0, 10) },
  })

  const mutation = useMutation({
    mutationFn: async (data: FormData) => {
      if (isEdit) return dataStore.updateInventory(item!.id, data)
      return dataStore.addInventory(data)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['inventory'] })
      toast.success(isEdit ? 'Updated!' : 'Item added!')
      onClose()
    },
    onError: () => toast.error('Error saving item'),
  })

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{isEdit ? '✏️ Edit Item' : '➕ Add Inventory Item'}</h2>
          <button className="btn btn-ghost btn-sm btn-icon" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit((d: any) => mutation.mutate(d))}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Restaurant</label>
              <select className="form-select" {...register('restaurant_id')}>
                <option value="">Select restaurant…</option>
                {restaurants.map((r: any) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
              {errors.restaurant_id && <span className="form-error">{errors.restaurant_id.message}</span>}
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Item Name</label>
                <input className="form-input" placeholder="e.g. Chicken Breast" {...register('item_name')} />
                {errors.item_name && <span className="form-error">{errors.item_name.message}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <input className="form-input" placeholder="e.g. Meat, Vegetables" {...register('category')} />
                {errors.category && <span className="form-error">{errors.category.message}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Quantity (kg)</label>
                <input className="form-input" type="number" step="0.01" {...register('quantity_kg')} />
                {errors.quantity_kg && <span className="form-error">{errors.quantity_kg.message}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Unit Cost ($)</label>
                <input className="form-input" type="number" step="0.01" {...register('unit_cost')} />
                {errors.unit_cost && <span className="form-error">{errors.unit_cost.message}</span>}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Date</label>
              <input className="form-input" type="date" {...register('date')} />
              {errors.date && <span className="form-error">{errors.date.message}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Notes</label>
              <textarea className="form-textarea" placeholder="Optional notes…" {...register('notes')} />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
              {mutation.isPending ? <span className="spinner" /> : (isEdit ? 'Save' : 'Add Item')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Inventory() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<InventoryItem | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['inventory'],
    queryFn: () => dataStore.getInventory(),
  })
  const { data: restaurants } = useQuery({
    queryKey: ['restaurants'],
    queryFn: () => dataStore.getRestaurants(),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => dataStore.deleteInventory(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['inventory'] }); toast.success('Deleted') },
    onError: () => toast.error('Delete failed'),
  })

  const list = (data ?? []).filter((i: any) =>
    i.item_name?.toLowerCase().includes(search.toLowerCase()) ||
    i.category?.toLowerCase().includes(search.toLowerCase())
  )

  const totalValue = list.reduce((s: number, i: any) => s + (i.quantity_kg * i.unit_cost), 0)

  return (
    <div className="page-content">
      <div className="page-header">
        <h1>Inventory</h1>
        <p>Track stock levels and ingredient usage across all restaurants</p>
      </div>

      <div className="grid-3" style={{ marginBottom: '24px' }}>
        <div className="stat-card">
          <div className="stat-icon cyan"><Package /></div>
          <div className="stat-label">Total Items</div>
          <div className="stat-value">{list.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green"><Package /></div>
          <div className="stat-label">Total Stock</div>
          <div className="stat-value">{list.reduce((s: number, i: any) => s + i.quantity_kg, 0).toFixed(1)}<span style={{ fontSize: 14, color: 'var(--text-muted)' }}> kg</span></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon amber"><Package /></div>
          <div className="stat-label">Total Value</div>
          <div className="stat-value"><span style={{ fontSize: 16 }}>$</span>{totalValue.toFixed(0)}</div>
        </div>
      </div>

      <div className="table-toolbar">
        <div className="search-input-wrap">
          <Search />
          <input className="form-input" placeholder="Search items or category…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setShowModal(true) }}>
          <Plus /> Add Item
        </button>
      </div>

      <div className="table-container">
        {isLoading ? (
          <div className="empty-state"><div className="spinner" style={{ width: 32, height: 32 }} /></div>
        ) : list.length === 0 ? (
          <div className="empty-state">
            <Package />
            <h3>No inventory items</h3>
            <p>Add your first stock item to get started</p>
          </div>
        ) : (
          <table>
            <thead><tr>
              <th>Item</th><th>Category</th><th>Restaurant</th>
              <th>Quantity</th><th>Unit Cost</th><th>Total Value</th><th>Date</th><th>Actions</th>
            </tr></thead>
            <tbody>
              {list.map((i: any) => (
                <tr key={i.id}>
                  <td><strong style={{ color: 'var(--text-primary)' }}>{i.item_name}</strong></td>
                  <td><span className="badge badge-blue">{i.category}</span></td>
                  <td>{i.restaurants?.name ?? i.restaurant_id}</td>
                  <td>{i.quantity_kg} kg</td>
                  <td>${i.unit_cost}</td>
                  <td style={{ color: 'var(--green-400)' }}>${(i.quantity_kg * i.unit_cost).toFixed(2)}</td>
                  <td>{i.date}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button className="btn btn-ghost btn-sm btn-icon" onClick={() => { setEditing(i); setShowModal(true) }}><Pencil style={{ width: 14 }} /></button>
                      <button className="btn btn-danger btn-sm btn-icon" onClick={() => { if (confirm('Delete item?')) deleteMutation.mutate(i.id) }}><Trash2 style={{ width: 14 }} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && <InventoryModal item={editing} restaurants={restaurants ?? []} onClose={() => setShowModal(false)} />}
    </div>
  )
}
