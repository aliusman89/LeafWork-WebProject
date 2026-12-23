import { Link } from 'react-router-dom';
import { CATEGORIES } from '../format.js';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div><p className="logo">Leafwork</p><p>A student-run board for finding and joining community service in Islamabad and Rawalpindi.</p></div>
        <nav aria-label="Footer"><h3>Explore</h3><ul>
          <li><Link to="/">Home</Link></li><li><Link to="/opportunities">Opportunities</Link></li>
          <li><Link to="/#how-it-works">How It Works</Link></li><li><Link to="/#about">About Us</Link></li><li><Link to="/#contact">Contact</Link></li></ul></nav>
        <div><h3>Categories</h3><ul>{CATEGORIES.map((c) => <li key={c}>{c}</li>)}</ul></div>
        <div><h3>Contact</h3><p>demo@leafwork.example<br />Islamabad, Pakistan<br />(demonstration only)</p></div>
      </div>
      <p className="copyright container">&copy; 2026 Leafwork. Web Engineering Assignment 3 (MERN).</p>
    </footer>
  );
}
