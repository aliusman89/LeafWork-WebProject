import { useAuth } from '../context/AuthContext.jsx';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useFetch } from '../useFetch.js';
import { useToast } from '../components/Toast.jsx';
import { Loading, ErrorBox, Empty } from '../components/States.jsx';
import Modal from '../components/Modal.jsx';
import ApplicationForm from '../components/ApplicationForm.jsx';
import { fmtDate } from '../format.js';

export default function MyApplications() {
  const toast = useToast();
  const { data, loading, error, reload } = useFetch(() => api('/applications/mine'), []);
  const [editing, setEditing] = useState(null);

  const { user } = useAuth();
  const records = (data?.applications || []).filter(a => a.attendance?.hours > 0);
  const total = records.reduce((sum, a) => sum + a.attendance.hours, 0);

  async function save(values) {
    const d = await api('/applications/' + editing._id, { method: 'PUT', body: values });
    setEditing(null); toast(d.message); reload();
  }
  async function withdraw(a) {
    if (!window.confirm('Withdraw your application for ' + a.opportunity?.title + '?')) return;
    try { await api('/applications/' + a._id, { method: 'DELETE' }); toast('Application withdrawn. The spot is available again.'); reload(); }
    catch (err) { toast(err.message); }
  }

  return (
    <div className="container section portfolio">
      <h1 style={{ fontSize: '1.9rem' }}>My applications</h1>
      {data && <section className="record" aria-label="Verified service">
        <div className="toolbar">
          <div><h2>Leafwork service record</h2><p>{user.fullName} ? {user.studentId}</p></div>
          {records.length > 0 && <button className="btn btn-secondary btn-sm" onClick={() => window.print()}>Print record</button>}
        </div>
        <strong>{total} verified hours</strong> across {records.length} {records.length === 1 ? 'event' : 'events'}
        {records.length === 0 && <p>After you volunteer, your organizer can verify your hours here.</p>}
        {records.map(({ _id, attendance: r }) => <div key={_id} className="toolbar entry">
          <div><b>{r.title}</b><br />{r.organization} ? {fmtDate(r.eventDate)}</div>
          <b>{r.hours} h</b>
        </div>)}
      </section>}
      <p className="muted">Edit pending applications or withdraw before attendance is recorded.</p>
      {loading && <Loading text="Loading your applications…" />}
      {error && <ErrorBox message={error} onRetry={reload} />}
      {data && (data.applications.length === 0
        ? <Empty>You have not applied for anything yet. <Link to="/opportunities">Browse opportunities</Link></Empty>
        : <ul className="app-list">{data.applications.map((a) => (
            <li className="app-item" key={a._id}>
              <div className="toolbar"><h3>{a.opportunity?.title}</h3><span className={'pill pill-' + a.status}>{a.attendance?.hours == null ? a.status : a.attendance.hours ? 'Completed' : 'Absent'}</span></div>
              <p className="muted">{a.opportunity?.organization} · {a.opportunity?.location} · {a.opportunity && fmtDate(a.opportunity.eventDate)}</p>
              <details><summary>Application details</summary><p>Phone: {a.phone} · Department: {a.department}</p>
              <p>Motivation: {a.motivation}</p></details>
              <div className="app-actions">
                {a.status === 'pending' && <button className="btn btn-secondary btn-sm" onClick={() => setEditing(a)}>Edit</button>}
                {a.attendance?.hours == null && <button className="btn btn-danger btn-sm" onClick={() => withdraw(a)}>Withdraw</button>}
              </div>
            </li>))}</ul>)}
      {editing && <Modal title="Edit application" onClose={() => setEditing(null)}>
        <ApplicationForm initial={{ phone: editing.phone, department: editing.department, motivation: editing.motivation }} submitLabel="Save changes" onSubmit={save} /></Modal>}
    </div>
  );
}
