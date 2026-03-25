import { NavLink } from 'react-router-dom'

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <span className="nav-logo">🛡️ CGV Guard</span>
        <div className="nav-links">
          <NavLink to="/" end className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
            Sites
          </NavLink>
          <NavLink to="/compare" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
            Compare
          </NavLink>
        </div>
      </div>
    </nav>
  )
}
