import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <span>&copy; {new Date().getFullYear()} Leafwork</span>
        <Link to="/contact">Contact us</Link>
      </div>
    </footer>
  );
}
