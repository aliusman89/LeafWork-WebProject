import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  return (
    <header className="site-header">
      <nav className="nav container" aria-label="Main">
        <Link className="logo" to="/" onClick={() => setOpen(false)}>
          <img src="/leaf.svg" alt="" width="34" height="34" />
          Leafwork
        </Link>
        <button className="menu-toggle" aria-expanded={open} aria-controls="navLinks" onClick={() => setOpen(!open)}>Menu</button>
        <ul className={'nav-links' + (open ? ' open' : '')} id="navLinks" onClick={() => setOpen(false)}>
          <li><NavLink to="/" end>Home</NavLink></li>
          <li><NavLink to="/opportunities">Opportunities</NavLink></li>
          {user?.role === 'student' && <li><NavLink to="/my-applications">My applications</NavLink></li>}
          {user?.role === 'organizer' && <li><NavLink to="/organizer">Dashboard</NavLink></li>}
          <li className="auth-slot">
            {user ? (<><span>{user.fullName.split(' ')[0]}</span><button className="link-btn" onClick={() => { logout(); navigate('/'); }}>Sign out</button></>)
                  : (<><Link to="/login">Sign in</Link><Link className="btn btn-primary" to="/register">Get started</Link></>)}
          </li>
        </ul>
      </nav>
    </header>
  );
}
