import React from 'react'
import { Link, useLocation } from 'react-router-dom'

interface NavbarProps {
  title?: string
  className?: string
}

const Navbar: React.FC<NavbarProps> = ({ title = 'Med-Jit', className = '' }) => {
  const location = useLocation()

  const isActive = (path: string) => {
    return location.pathname === path ? 'active' : ''
  }

  return (
    <nav className={`navbar ${className}`}>
      <div className="navbar-brand">
        <h1>{title}</h1>
      </div>
      <div className="navbar-menu">
        <Link to="/dashboard" className={`navbar-item ${isActive('/dashboard')}`}>
          Dashboard
        </Link>
        <Link to="/items" className={`navbar-item ${isActive('/items')}`}>
          Ürünler
        </Link>
        <Link to="/reports" className={`navbar-item ${isActive('/reports')}`}>
          Raporlar
        </Link>
        <Link to="/forecast" className={`navbar-item ${isActive('/forecast')}`}>
          Tahmin
        </Link>
        <Link to="/supplier-topsis" className={`navbar-item ${isActive('/supplier-topsis')}`}>
          Tedarikçi
        </Link>
      </div>
    </nav>
  )
}

export default Navbar
