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
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20C4 10 10 4 20 4c0 10-6 16-16 16z" fill="#315C48" /><path d="M4 20L14 10" stroke="#F8F9F6" strokeWidth="1.6" /></svg>
          Leafwork
        </Link>
        <button className="menu-toggle" aria-expanded={open} aria-controls="navLinks" onClick={() => setOpen(!open)}>Menu</button>
        <ul className={'nav-links' + (open ? ' open' : '')} id="navLinks" onClick={() => setOpen(false)}>
          <li><NavLink to="/" end>Home</NavLink></li>
          <li><NavLink to="/opportunities">Opportunities</NavLink></li>
          <li><Link to="/#how-it-works">How It Works</Link></li>
          <li><Link to="/#about">About Us</Link></li>
          <li><Link to="/#contact">Contact</Link></li>
          {user?.role === 'student' && <li><NavLink to="/my-applications">My applications</NavLink></li>}
          {user?.role === 'organizer' && <li><NavLink to="/organizer">Dashboard</NavLink></li>}
          <li><Link className="btn btn-primary" to="/opportunities">Find Opportunities</Link></li>
          <li className="auth-slot">
            {user ? (<><span>Hi, {user.fullName.split(' ')[0]}</span><button className="link-btn" onClick={() => { logout(); navigate('/'); }}>Sign out</button></>)
                  : (<><Link to="/login">Sign in</Link><Link to="/register">Register</Link></>)}
          </li>
        </ul>
      </nav>
    </header>
  );
}
