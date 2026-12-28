import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import { Loading, ErrorBox } from './components/States.jsx';
import { useAuth } from './context/AuthContext.jsx';
import Home, { ContactForm } from './pages/Home.jsx';
import Opportunities from './pages/Opportunities.jsx';
import OpportunityDetail from './pages/OpportunityDetail.jsx';
import AuthPage from './pages/AuthPage.jsx';
import MyApplications from './pages/MyApplications.jsx';
import Organizer from './pages/Organizer.jsx';

// Scrolls to #about, #contact etc. or back to the top when the page changes.
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 60);
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

// Role-aware route: must be signed in, and (optionally) must have the given role.
function Protected({ role, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="container section"><Loading text="Checking your session…" /></div>;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (role && user.role !== role) return <div className="container section"><ErrorBox message={`This page is only for ${role} accounts.`} /></div>;
  return children;
}

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar />
      <ScrollManager />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/opportunities" element={<Opportunities />} />
          <Route path="/opportunities/:id" element={<OpportunityDetail />} />
          <Route path="/contact" element={<ContactForm />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/my-applications" element={<Protected role="student"><MyApplications /></Protected>} />
          <Route path="/organizer" element={<Protected role="organizer"><Organizer /></Protected>} />
          <Route path="*" element={<div className="container section"><ErrorBox message="Page not found." /><Link to="/">Back to home</Link></div>} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}