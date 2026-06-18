import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import { toast } from 'sonner'
import { smartLogixFacade } from '@/facades/SmartLogixFacade'
import { buildCategories } from '@/services/normalizers'
import { formatCLP } from '@/utils/format'
import { PRODUCT_LIMITS, onlyErrors, validators } from '@/utils/validators'

const EMPTY_FORM = {
  name: '',
  sku: '',
  price: '',
  stock: '',
  minimumStock: '',
  imageUrl: '',
}

const invalidStyle = {
  borderColor: 'var(--destructive)',
  boxShadow: '0 0 0 3px oklch(0.6 0.24 27 / 15%)',
}

function toProductRequest(form) {
  return {
    name: form.name.trim(),
    sku: form.sku.trim(),
    price: Number(form.price),
    stock: Number(form.stock),
    minimumStock: Number(form.minimumStock),
    imageUrl: form.imageUrl.trim() || null,
  }
}

function validateProductForm(form) {
  const name = String(form.name || '').trim()
  const sku = String(form.sku || '').trim()
  const imageUrl = String(form.imageUrl || '').trim()
  let imageError = ''
  if (imageUrl.length > PRODUCT_LIMITS.imageUrl) {
    imageError = `La URL de imagen no puede superar ${PRODUCT_LIMITS.imageUrl} caracteres`
  } else if (imageUrl) {
    try {
      new URL(imageUrl)
    } catch {
      imageError = 'Ingresa una URL valida'
    }
  }

  return onlyErrors({
    name: validators.required(name, 'El nombre') || (name.length > PRODUCT_LIMITS.name ? `El nombre no puede superar ${PRODUCT_LIMITS.name} caracteres` : ''),
    sku: validators.required(sku, 'El SKU') || (sku.length > PRODUCT_LIMITS.sku ? `El SKU no puede superar ${PRODUCT_LIMITS.sku} caracteres` : ''),
    price: validators.positiveMoney(form.price, 'El precio'),
    stock: validators.required(form.stock, 'El stock') || validators.nonNegativeInteger(form.stock, 'El stock', PRODUCT_LIMITS.stock),
    minimumStock: validators.required(form.minimumStock, 'El stock minimo') || validators.nonNegativeInteger(form.minimumStock, 'El stock minimo', PRODUCT_LIMITS.stock),
    imageUrl: imageError,
  })
}

function Field({ label, type = 'text', value, error, onChange, placeholder, min, max, step, maxLength }) {
  return (
    <div className="field">
      <label className="label">{label}</label>
      <input
        className="input"
        type={type}
        min={min}
        max={max}
        step={step}
        maxLength={maxLength}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        style={error ? invalidStyle : undefined}
      />
      {error && <p className="error-msg">{error}</p>}
    </div>
  )
}

function ProductForm({ form, setForm, errors, setErrors, editing, saving, onSubmit, onCancel }) {
  const up = key => event => {
    setForm(prev => ({ ...prev, [key]: event.target.value }))
    setErrors(prev => ({ ...prev, [key]: '' }))
  }

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2 className="font-bold">{editing ? 'Editar producto' : 'Agregar producto'}</h2>
        <button className="btn btn-ghost btn-icon" type="button" onClick={onCancel}><X size={16} /></button>
      </div>

      <form className="form-grid form-grid-2" onSubmit={onSubmit} noValidate>
        <Field label="Nombre" maxLength={PRODUCT_LIMITS.name} value={form.name} error={errors.name} onChange={up('name')} />
        <Field label="SKU" maxLength={PRODUCT_LIMITS.sku} value={form.sku} error={errors.sku} onChange={up('sku')} />
        <Field label="Precio" type="number" min="1" step="1" value={form.price} error={errors.price} onChange={up('price')} />
        <Field label="Stock" type="number" min="0" max={PRODUCT_LIMITS.stock} step="1" value={form.stock} error={errors.stock} onChange={up('stock')} />
        <Field label="Stock minimo" type="number" min="0" max={PRODUCT_LIMITS.stock} step="1" value={form.minimumStock} error={errors.minimumStock} onChange={up('minimumStock')} />
        <Field label="URL de imagen" type="url" maxLength={PRODUCT_LIMITS.imageUrl} value={form.imageUrl} error={errors.imageUrl} onChange={up('imageUrl')} placeholder="https://..." />
        <div className="field form-grid-full">
          <label className="label">Preview</label>
          <div className="flex items-center gap-3">
            <img
              src={form.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80'}
              alt=""
              style={{ width: '5rem', height: '5rem', borderRadius: '0.5rem', objectFit: 'cover', border: '1px solid var(--border)' }}
            />
            <p className="text-sm text-muted">La imagen se mostrara en el catalogo.</p>
          </div>
        </div>
        <div className="form-grid-full flex justify-end gap-2">
          <button className="btn btn-outline" type="button" onClick={onCancel}>Cancelar</button>
          <button className="btn btn-accent" type="submit" disabled={saving}>
            {saving ? 'Guardando...' : editing ? 'Guardar cambios' : 'Crear producto'}
          </button>
        </div>
      </form>
    </div>
  )
}

function DeactivateModal({ product, loading, onClose, onConfirm }) {
  if (!product) return null
  return (
    <div className="modal-overlay" role="presentation">
      <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="deactivate-product-title">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2 id="deactivate-product-title" className="font-bold text-lg">Desactivar producto</h2>
            <p className="text-sm text-muted">El producto dejara de mostrarse como activo.</p>
          </div>
          <button className="btn btn-ghost btn-icon-sm" type="button" onClick={onClose} disabled={loading}><X size={14} /></button>
        </div>
        <div className="confirm-data">
          <strong>{product.name}</strong>
          <p>SKU: {product.sku || '-'}</p>
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <button className="btn btn-outline" type="button" onClick={onClose} disabled={loading}>Cancelar</button>
          <button className="btn btn-destructive" type="button" onClick={onConfirm} disabled={loading}>
            {loading ? 'Desactivando...' : 'Desactivar'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('all')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formErrors, setFormErrors] = useState({})
  const [deactivateTarget, setDeactivateTarget] = useState(null)
  const [deactivating, setDeactivating] = useState(false)

  const loadProducts = async () => {
    const data = await smartLogixFacade.listAdminProducts()
    setProducts(data)
  }

  useEffect(() => {
    let alive = true
    smartLogixFacade.listAdminProducts()
      .then(data => alive && setProducts(data))
      .catch(err => alive && setError(err.message || 'No se pudieron cargar los productos.'))
      .finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [])

  const categories = buildCategories(products)
  const filtered = products.filter(p =>
    (cat === 'all' || p.category === cat) &&
    p.name.toLowerCase().includes(q.toLowerCase())
  )

  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setFormErrors({})
    setFormOpen(true)
  }

  const openEdit = product => {
    setEditing(product)
    setForm({
      name: product.name ?? '',
      sku: product.sku ?? '',
      price: product.price ?? '',
      stock: product.stock ?? '',
      minimumStock: product.minStock ?? product.minimumStock ?? '',
      imageUrl: product.imageUrl ?? product.image ?? '',
    })
    setFormErrors({})
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditing(null)
    setForm(EMPTY_FORM)
    setFormErrors({})
  }

  const saveProduct = async event => {
    event.preventDefault()
    const nextErrors = validateProductForm(form)
    setFormErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSaving(true)
    try {
      const request = toProductRequest(form)
      if (editing) {
        await smartLogixFacade.updateProduct(editing.id, request)
        toast.success('Producto actualizado')
      } else {
        await smartLogixFacade.createProduct(request)
        toast.success('Producto creado')
      }
      await loadProducts()
      closeForm()
    } catch (err) {
      toast.error(err.message || 'No se pudo guardar el producto')
    } finally {
      setSaving(false)
    }
  }

  const confirmDeactivate = async () => {
    if (!deactivateTarget) return
    setDeactivating(true)
    try {
      await smartLogixFacade.deactivateProduct(deactivateTarget.id)
      await loadProducts()
      toast.success('Producto desactivado')
      setDeactivateTarget(null)
    } catch (err) {
      toast.error(err.message || 'No se pudo desactivar el producto')
    } finally {
      setDeactivating(false)
    }
  }

  if (loading) return <div>Cargando productos...</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Productos</h1>
        <button className="btn btn-accent" type="button" onClick={openCreate}><Plus size={16} /> Agregar producto</button>
      </div>
      {error && <p className="error-msg">{error}</p>}
      {formOpen && (
        <ProductForm
          form={form}
          setForm={setForm}
          errors={formErrors}
          setErrors={setFormErrors}
          editing={editing}
          saving={saving}
          onSubmit={saveProduct}
          onCancel={closeForm}
        />
      )}

      <div className="flex gap-3 flex-wrap">
        <div className="search-wrap" style={{ flex: 1, minWidth: '200px' }}>
          <Search className="search-icon" size={16} />
          <input className="input" value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar..." />
        </div>
        <select className="select" style={{ width: '12rem' }} value={cat} onChange={e => setCat(e.target.value)}>
          <option value="all">Todas las categorias</option>
          {categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
        </select>
      </div>

      <div className="card overflow-hidden">
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead><tr><th>Imagen</th><th>Nombre</th><th>SKU</th><th>Precio</th><th>Stock</th><th>Estado</th><th></th></tr></thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id}>
                  <td><img src={p.image} alt="" style={{ width: '2.5rem', height: '2.5rem', borderRadius: '0.375rem', objectFit: 'cover' }} /></td>
                  <td className="font-semibold">{p.name}</td>
                  <td>{p.sku || '-'}</td>
                  <td className="font-bold">{formatCLP(p.price)}</td>
                  <td>{p.stock}</td>
                  <td><span className={`badge ${p.active ? 'badge-success' : 'badge-default'}`}>{p.active ? 'Activo' : 'Inactivo'}</span></td>
                  <td>
                    <div className="flex gap-1">
                      <Link to={`/productos/${p.id}`} className="btn btn-ghost btn-icon"><Eye size={16} /></Link>
                      <button className="btn btn-ghost btn-icon" type="button" onClick={() => openEdit(p)}><Pencil size={16} /></button>
                      <button className="btn btn-ghost btn-icon" type="button" onClick={() => setDeactivateTarget(p)}><Trash2 size={16} style={{ color: 'var(--destructive)' }} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <DeactivateModal
        product={deactivateTarget}
        loading={deactivating}
        onClose={() => !deactivating && setDeactivateTarget(null)}
        onConfirm={confirmDeactivate}
      />
    </div>
  )
}
