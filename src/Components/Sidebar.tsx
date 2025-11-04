import React from 'react'
import { Link, useLocation } from 'react-router-dom'

interface SidebarProps {
  isOpen?: boolean
  onToggle?: () => void
  className?: string
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen = false, onToggle, className = '' }) => {
  const location = useLocation()

  const isActive = (path: string) => {
    return location.pathname === path ? 'active' : ''
  }

  const menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/items', label: 'Ürünler', icon: '📦' },
    { path: '/reports', label: 'Raporlar', icon: '📋' },
    { path: '/forecast', label: 'Tahmin', icon: '🔮' },
    { path: '/supplier-topsis', label: 'Tedarikçi', icon: '🏢' },
  ]

  return (
    <aside className={`sidebar ${isOpen ? 'open' : 'closed'} ${className}`}>
      <button onClick={onToggle} className="sidebar-toggle">
        {isOpen ? '✕' : '☰'}
      </button>
      <ul className="sidebar-menu">
        {menuItems.map((item) => (
          <li key={item.path}>
            <Link 
              to={item.path} 
              className={`sidebar-item ${isActive(item.path)}`}
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span className="sidebar-label">{item.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  )
}

export default Sidebar
