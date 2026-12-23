import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useFetch } from '../useFetch.js';
import { useToast } from '../components/Toast.jsx';
import { Loading, ErrorBox } from '../components/States.jsx';
import OpportunityCard from '../components/OpportunityCard.jsx';
import Field from '../components/Field.jsx';
import { useState } from 'react';

function Summary() {
  const { data, loading, error, reload } = useFetch(() => api('/stats/summary'), []);
  if (loading) return <Loading text="Loading summary…" />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  const max = Math.max(1, ...data.byCategory.map((c) => c.count));
  return (
    <>
      <div className="stat-row">
        <div className="stat-card"><strong>{data.opportunities}</strong><span>Opportunities listed</span></div>
        <div className="stat-card"><strong>{data.openSlots}</strong><span>Spots still open</span></div>
        <div className="stat-card"><strong>{data.applications}</strong><span>Applications made</span></div>
        <div className="stat-card"><strong>{data.volunteers}</strong><span>Students registered</span></div>
      </div>
      <div className="panel">
        <h3>Where volunteers are needed</h3>
        {data.byCategory.map((c) => (
          <div className="bar-row" key={c.category}>
            <span>{c.category}</span>
            <div className="meter" aria-hidden="true"><span style={{ width: (c.count / max) * 100 + '%' }} /></div>
            <b>{c.count}</b>
          </div>
        ))}
      </div>
    </>
  );
}

function Upcoming() {
  const { data, loading, error, reload } = useFetch(() => api('/opportunities', { params: { availability: 'available', limit: 3 } }), []);
  if (loading) return <Loading />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  return <div className="grid">{data.opportunities.map((o) => <OpportunityCard key={o._id} o={o} />)}</div>;
}

function ContactForm() {
  const toast = useToast();
  const [v, setV] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault(); setBusy(true); setErrors({});
    try { const d = await api('/contact', { method: 'POST', body: v }); toast(d.message); setV({ name: '', email: '', message: '' }); }
    catch (err) { setErrors(err.errors || {}); toast(err.message); }
    finally { setBusy(false); }
  }
  return (
    <form onSubmit={submit}>
      <Field label="Name" id="c-name" error={errors.name}><input id="c-name" required minLength={2} maxLength={60} value={v.name} onChange={set('name')} autoComplete="name" /></Field>
      <Field label="Email" id="c-email" error={errors.email}><input id="c-email" type="email" required value={v.email} onChange={set('email')} autoComplete="email" /></Field>
      <Field label="Message" id="c-message" error={errors.message}><textarea id="c-message" rows={4} required minLength={10} maxLength={500} value={v.message} onChange={set('message')} /></Field>
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Sending…' : 'Send message'}</button>
    </form>
  );
}

export default function Home() {
  return (
    <>
      <section className="hero container">
        <div className="hero-text">
          <h1>Make your time matter.</h1>
          <p>Discover meaningful volunteering opportunities, connect with communities and make a difference beyond the classroom.</p>
          <div className="hero-actions">
            <Link className="btn btn-primary" to="/opportunities">Browse Opportunities</Link>
            <Link className="text-link" to="/#how-it-works">Learn more</Link>
          </div>
        </div>
        <figure className="hero-image"><img src="/hero.svg" alt="Illustration of volunteers planting saplings on a green hillside" /></figure>
      </section>

      <section className="container" style={{ paddingBottom: 48 }}><Summary /></section>

      <section id="how-it-works" className="band">
        <div className="container">
          <h2>How it works</h2>
          <ol className="steps">
            <li><span className="step-num">1</span><h3>Discover</h3><p>Browse opportunities that match your interests and availability.</p></li>
            <li><span className="step-num">2</span><h3>Apply</h3><p>Explore the details and submit your application through the platform.</p></li>
            <li><span className="step-num">3</span><h3>Make a difference</h3><p>Join the initiative, contribute your time and help your community.</p></li>
          </ol>
        </div>
      </section>

      <section className="container section">
        <div className="toolbar"><h2>Coming up soon</h2><Link to="/opportunities">See all opportunities</Link></div>
        <Upcoming />
      </section>

      <section id="about" className="band">
        <div className="container about">
          <div>
            <h2>About us</h2>
            <p>Leafwork started as a simple idea: students want to help, but the information is scattered across society posters, WhatsApp groups and word of mouth. We bring those listings into one place.</p>
            <p>Societies and nonprofits post their drives here and review who applies; students search, apply and track their applications. We work to get more students into social work, support the groups that run these drives, spread environmental awareness, back education initiatives and make volunteering easier to reach.</p>
          </div>
          <aside className="about-aside" aria-label="Focus areas">
            <h3>What we focus on</h3>
            <ul><li>Student participation in social work</li><li>Support for nonprofit organizations</li><li>Environmental awareness</li><li>Educational initiatives</li><li>Accessible volunteering</li></ul>
          </aside>
        </div>
      </section>

      <section id="contact" className="container section contact">
        <div><h2>Contact</h2><p>Questions about a listing, or want your society's drive added? Send us a note.</p><p>Demo address: <strong>demo@leafwork.example</strong></p></div>
        <ContactForm />
      </section>
    </>
  );
}
