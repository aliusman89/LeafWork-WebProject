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
  return (
    <dl className="stats">
      <div><dt>Open spots</dt><dd>{data.openSlots}</dd></div>
      <div><dt>Students</dt><dd>{data.volunteers}</dd></div>
      <div><dt>Applications</dt><dd>{data.applications}</dd></div>
    </dl>
  );
}

function Upcoming() {
  const { data, loading, error, reload } = useFetch(() => api('/opportunities', { params: { availability: 'available', limit: 3 } }), []);
  if (loading) return <Loading />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (!data.opportunities.length) return <p className="empty">No open spots right now. Check back for new events.</p>;
  return <div className="grid upcoming">{data.opportunities.map((o) => <OpportunityCard key={o._id} o={o} />)}</div>;
}

export function ContactForm() {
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
    <div className="container section"><form className="panel narrow" onSubmit={submit}>
      <h1>Contact us</h1>
      <Field label="Name" id="c-name" error={errors.name}><input id="c-name" required minLength={2} maxLength={60} value={v.name} onChange={set('name')} autoComplete="name" /></Field>
      <Field label="Email" id="c-email" error={errors.email}><input id="c-email" type="email" required value={v.email} onChange={set('email')} autoComplete="email" /></Field>
      <Field label="Message" id="c-message" error={errors.message}><textarea id="c-message" rows={4} required minLength={10} maxLength={500} value={v.message} onChange={set('message')} /></Field>
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Sending…' : 'Send message'}</button>
    </form></div>
  );
}

export default function Home() {
  return (
    <div className="container landing">
      <section className="hero">
        <div className="hero-text">
          <span className="eyebrow">Islamabad &amp; Rawalpindi</span>
          <h1>Volunteer <em>locally.</em></h1>
          <p>Find a cause near campus, join a team and keep a record of your verified hours.</p>
          <Link className="btn btn-primary" to="/opportunities">Explore opportunities <span aria-hidden="true">→</span></Link>
        </div>
      </section>
      <section className="featured">
        <div className="toolbar"><h2>Upcoming opportunities</h2><Link to="/opportunities">View all →</Link></div>
        <Upcoming />
      </section>
      <Summary />
    </div>
  );
}
