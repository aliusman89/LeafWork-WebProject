import { useState } from 'react';
import { api } from '../api.js';
import { useFetch } from '../useFetch.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';
import { Loading, ErrorBox, Empty } from '../components/States.jsx';
import Modal from '../components/Modal.jsx';
import Field from '../components/Field.jsx';
import SlotMeter from '../components/SlotMeter.jsx';
import { campusToday, CATEGORIES, fmtDate, dateInput } from '../format.js';

function OpportunityForm({ initial, onSubmit }) {
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault(); setBusy(true); setErrors({}); setMessage('');
    try { await onSubmit(v); } catch (err) { setErrors(err.errors || {}); setMessage(err.message); } finally { setBusy(false); }
  }
  return (
    <form onSubmit={submit}>
      <Field label="Title" id="o-title" error={errors.title}><input id="o-title" required minLength={3} maxLength={100} value={v.title} onChange={set('title')} /></Field>
      <Field label="Organization" id="o-org" error={errors.organization}><input id="o-org" required maxLength={80} value={v.organization} onChange={set('organization')} /></Field>
      <div className="row">
        <Field label="Category" id="o-cat" error={errors.category}><select id="o-cat" value={v.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
        <Field label="Location" id="o-loc" error={errors.location}><input id="o-loc" required maxLength={80} value={v.location} onChange={set('location')} /></Field>
      </div>
      <div className="row">
        <Field label="Event date" id="o-date" error={errors.eventDate}><input id="o-date" type="date" required value={v.eventDate} onChange={set('eventDate')} /></Field>
        <Field label="Application deadline" id="o-dead" error={errors.deadline}><input id="o-dead" type="date" required value={v.deadline} onChange={set('deadline')} /></Field>
      </div>
      {v.deadline && v.deadline < campusToday() && (
        <p className="closed" role="status">This deadline has passed. Students won’t see this listing.</p>
      )}
      <div className="row">
        <Field label="Duration" id="o-dur" error={errors.duration}><input id="o-dur" required maxLength={30} placeholder="3 hours" value={v.duration} onChange={set('duration')} /></Field>
        <Field label="Volunteers required" id="o-total" error={errors.totalVolunteers}><input id="o-total" type="number" min={1} max={500} required value={v.totalVolunteers} onChange={set('totalVolunteers')} /></Field>
      </div>
      <Field label="Description" id="o-desc" error={errors.description}><textarea id="o-desc" rows={4} required minLength={10} maxLength={500} value={v.description} onChange={set('description')} /></Field>
      <p className="form-message" role="alert">{message}</p>
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save opportunity'}</button>
    </form>
  );
}

function Attendance({ application, opp, reload }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const hours = application.attendance?.hours;
  if (hours != null) return <strong>{hours ? hours + ' hours verified' : 'Marked absent'}</strong>;
  if (dateInput(opp.eventDate) > campusToday()) return <p>Attendance opens on {fmtDate(opp.eventDate)}.</p>;

  async function save(event) {
    event.preventDefault();
    const value = Number(event.currentTarget.elements.hours.value);
    const action = value ? 'Verify ' + value + ' hours for ' : 'Mark absent: ';
    if (!window.confirm(action + application.user.fullName + '? This is permanent.')) return;
    setBusy(true);
    try {
      await api('/applications/' + application._id + '/attendance', { method: 'PATCH', body: { hours: value } });
      reload();
    } catch (err) { setError(err.message); setBusy(false); }
  }
  return <form onSubmit={save} className="attendance">
    <label>Hours served (0 if absent)
      <input type="number" name="hours" required min="0" max="24" step="0.25" placeholder="e.g. 2.5" />
    </label>
    <button className="btn btn-primary btn-sm" disabled={busy}>Record attendance</button>
    {error && <p role="alert">{error}</p>}
  </form>;
}

function Applicants({ opp, onChanged }) {
  const toast = useToast();
  const { data, loading, error, reload } = useFetch(() => api(`/opportunities/${opp._id}/applications`), [opp._id]);
  async function review(a, status) {
    try { await api(`/applications/${a._id}/status`, { method: 'PATCH', body: { status } }); toast('Application ' + status + '.'); reload(); onChanged(); }
    catch (err) { toast(err.message); }
  }
  if (loading) return <Loading text="Loading applicants…" />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (data.applications.length === 0) return <Empty>No applications yet.</Empty>;
  return data.applications.map((a) => (
    <div className="applicant" key={a._id}>
      <div className="toolbar"><strong>{a.user?.fullName}</strong><span className={'pill pill-' + a.status}>{a.status}</span></div>
      <p className="muted">{a.user?.email} · ID {a.user?.studentId} · {a.department} · {a.phone}</p>
      <p>{a.motivation}</p>
      {a.status === 'accepted' && <Attendance application={a} opp={opp} reload={reload} />}
      {a.status === 'pending' && <div className="app-actions">
        <button className="btn btn-primary btn-sm" onClick={() => review(a, 'accepted')}>Accept</button>
        <button className="btn btn-danger btn-sm" onClick={() => review(a, 'declined')}>Decline</button></div>}
    </div>));
}

const blank = (org) => ({ title: '', organization: org || '', category: CATEGORIES[0], location: '', eventDate: '', deadline: '', duration: '', totalVolunteers: 10, description: '' });

export default function Organizer() {
  const { user } = useAuth();
  const toast = useToast();
  const { data, loading, error, reload } = useFetch(() => api('/opportunities/mine'), []);
  const [editing, setEditing] = useState(null);     // null | 'new' | opportunity
  const [viewing, setViewing] = useState(null);
  const opps = data?.opportunities || [];
  const sum = (k) => opps.reduce((n, o) => n + o.counts[k], 0);
  const totalSlots = opps.reduce((n, o) => n + o.totalVolunteers, 0);
  const filled = opps.reduce((n, o) => n + (o.totalVolunteers - o.availableSlots), 0);

  async function save(values) {
    const body = { ...values, totalVolunteers: Number(values.totalVolunteers) };
    if (editing === 'new') await api('/opportunities', { method: 'POST', body });
    else await api('/opportunities/' + editing._id, { method: 'PUT', body });
    setEditing(null); toast('Opportunity saved.'); reload();
  }
  async function remove(o) {
    if (!window.confirm(`Delete "${o.title}" and all its applications?`)) return;
    try { await api('/opportunities/' + o._id, { method: 'DELETE' }); toast('Opportunity deleted.'); reload(); } catch (err) { toast(err.message); }
  }

  return (
    <div className="container section">
      <div className="toolbar"><div><h1 style={{ fontSize: '1.9rem', marginBottom: 4 }}>Organizer dashboard</h1><p className="muted">{user.organization}</p></div>
        <button className="btn btn-primary" onClick={() => setEditing('new')}>New opportunity</button></div>
      {loading && <Loading text="Loading your opportunities…" />}
      {error && <ErrorBox message={error} onRetry={reload} />}
      {data && <>
        <div className="stat-row">
          <div className="stat-card"><strong>{opps.length}</strong><span>My opportunities</span></div>
          <div className="stat-card"><strong>{sum('pending')}</strong><span>Waiting for review</span></div>
          <div className="stat-card"><strong>{sum('accepted')}</strong><span>Accepted volunteers</span></div>
          <div className="stat-card"><strong>{totalSlots ? Math.round((filled / totalSlots) * 100) : 0}%</strong><span>Spots filled</span></div>
        </div>
        {opps.length === 0 ? <Empty>You have not posted anything yet. Click New opportunity to start.</Empty>
          : <div className="org-list">{opps.map((o) => (
              <div className="org-row" key={o._id}>
                <div><h3>{o.title}</h3><p>{o.location} · {fmtDate(o.eventDate)}</p>
                  {dateInput(o.deadline) < campusToday()
                    ? <p className="closed">Applications closed · {fmtDate(o.deadline)}</p>
                    : <p>Apply by {fmtDate(o.deadline)}</p>}
                  <div className="counts"><span className="pill pill-pending">{o.counts.pending} pending</span><span className="pill pill-accepted">{o.counts.accepted} accepted</span><span className="pill pill-declined">{o.counts.declined} declined</span></div></div>
                <SlotMeter available={o.availableSlots} total={o.totalVolunteers} />
                <div className="app-actions">
                  <button className="btn btn-secondary btn-sm" onClick={() => setViewing(o)}>Applicants</button>
                  <button className="btn btn-secondary btn-sm" onClick={() => setEditing(o)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => remove(o)}>Delete</button>
                </div>
              </div>))}</div>}
      </>}
      {editing && <Modal title={editing === 'new' ? 'New opportunity' : 'Edit opportunity'} onClose={() => setEditing(null)}>
        <OpportunityForm onSubmit={save} initial={editing === 'new' ? blank(user.organization) : { ...editing, eventDate: dateInput(editing.eventDate), deadline: dateInput(editing.deadline) }} /></Modal>}
      {viewing && <Modal title={'Applicants: ' + viewing.title} onClose={() => setViewing(null)}><Applicants opp={viewing} onChanged={reload} /></Modal>}
    </div>
  );
}
