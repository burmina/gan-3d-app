import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../stores/auth'

export function Navbar() {
  const { isAuthenticated, logout } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/')

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="aether-header">
      <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
        <Link to="/" className="aether-brand">Aether3D</Link>
        {isAuthenticated && (
          <nav className="aether-header-nav">
            <Link to="/projects" className={isActive('/projects') ? 'active' : ''}>
              Library
            </Link>
          </nav>
        )}
      </div>
      <div className="aether-header-actions">
        {isAuthenticated ? (
          <>
            <button className="icon-btn" title="Settings">
              <span className="material-symbols-outlined">settings</span>
            </button>
            <button className="icon-btn" title="Notifications">
              <span className="material-symbols-outlined">notifications</span>
            </button>
            <button onClick={handleLogout} className="btn btn-outline-cyan btn-sm">
              Logout
            </button>
            <div className="avatar">
              <span className="material-symbols-outlined" style={{ fontSize: 20 }}>person</span>
            </div>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-ghost btn-sm">Sign In</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
          </>
        )}
      </div>
    </header>
  )
}
