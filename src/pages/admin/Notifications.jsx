import { useEffect, useState } from 'react'
import { Bell, Package, CreditCard, ShoppingBag } from 'lucide-react'
import { smartLogixFacade } from '@/facades/SmartLogixFacade'
import { toast } from 'sonner'

const icons = { pedido: ShoppingBag, stock: Package, pago: CreditCard }

export default function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    smartLogixFacade.listNotifications()
      .then(data => alive && setNotifications(data))
      .catch(err => alive && setError(err.message || 'No se pudieron cargar las notificaciones.'))
      .finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [])

  const markRead = async notification => {
    if (notification.read) return
    try {
      const updated = await smartLogixFacade.markNotificationAsRead(notification.id)
      setNotifications(prev => prev.map(item => item.id === notification.id ? updated : item))
    } catch (err) {
      toast.error(err.message || 'No se pudo marcar como leida')
    }
  }

  if (loading) return <div>Cargando notificaciones...</div>

  return (
    <div className="space-y-6" style={{ maxWidth: '48rem' }}>
      <h1 className="flex items-center gap-2" style={{ fontSize: '1.5rem', fontWeight: 700 }}>
        <Bell size={22} /> Notificaciones
      </h1>
      {error && <p className="error-msg">{error}</p>}
      <div>
        {notifications.map(n => {
          const Icon = icons[n.type] ?? Package
          return (
            <div key={n.id} className={`notif-item${!n.read ? ' unread' : ''}`} onClick={() => markRead(n)} role="button" tabIndex={0}>
              <div className="notif-icon"><Icon size={16} /></div>
              <div className="notif-body">
                <div className="notif-title-row">
                  <p className="notif-title">{n.title}</p>
                  {!n.read && <div className="notif-dot" />}
                </div>
                <p className="notif-msg">{n.message}</p>
                <p className="notif-date">{n.date}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
