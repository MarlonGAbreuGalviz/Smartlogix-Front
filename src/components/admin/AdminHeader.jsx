import { Menu, Bell } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/store/authStore'

export function AdminHeader({ onMenu }) {
  const user = useAuth(s => s.user)
  return (
    <header className="admin-header">
      <button className="btn btn-ghost btn-icon lg-hide" onClick={onMenu}><Menu size={20} /></button>
      <span className="admin-header-title">Panel administrativo</span>
      <div className="admin-header-right">
        <Link to="/admin/notificaciones">
          <button className="btn btn-ghost btn-icon"><Bell size={20} /></button>
        </Link>
        <div className="flex items-center gap-2">
          <div className="admin-avatar">{user?.nombre?.[0] ?? 'A'}</div>
          <div className="admin-user-info">
            <div className="name">{user?.nombre ?? 'Admin'}</div>
            <div className="role">{user?.role ?? 'ADMIN'}</div>
          </div>
        </div>
      </div>
    </header>
  )
}
