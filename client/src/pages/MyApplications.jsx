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

  async function save(values) {
    const d = await api('/applications/' + editing._id, { method: 'PUT', body: values });
    setEditing(null); toast(d.message); reload();
  }
  async function withdraw(a) {
    if (!window.confirm('Withdraw your application for ' + a.opportunity.title + '?')) return;
    try { await api('/applications/' + a._id, { method: 'DELETE' }); toast('Application withdrawn. The spot is available again.'); reload(); }
    catch (err) { toast(err.message); }
  }

  return (
    <div className="container section">
      <h1 style={{ fontSize: '1.9rem' }}>My applications</h1>
      <p className="muted">Organizers review each application. You can edit or withdraw while it is pending.</p>
      {loading && <Loading text="Loading your applications…" />}
      {error && <ErrorBox message={error} onRetry={reload} />}
      {data && (data.applications.length === 0
        ? <Empty>You have not applied for anything yet. <Link to="/opportunities">Browse opportunities</Link></Empty>
        : <ul className="app-list">{data.applications.map((a) => (
            <li className="app-item" key={a._id}>
              <div className="toolbar"><h3>{a.opportunity?.title}</h3><span className={'pill pill-' + a.status}>{a.status}</span></div>
              <p className="muted">{a.opportunity?.organization} · {a.opportunity?.location} · {a.opportunity && fmtDate(a.opportunity.eventDate)}</p>
              <p>Phone: {a.phone} · Department: {a.department}</p>
              <p>Motivation: {a.motivation}</p>
              <div className="app-actions">
                {a.status === 'pending' && <button className="btn btn-secondary btn-sm" onClick={() => setEditing(a)}>Edit</button>}
                <button className="btn btn-danger btn-sm" onClick={() => withdraw(a)}>Withdraw</button>
              </div>
            </li>))}</ul>)}
      {editing && <Modal title="Edit application" onClose={() => setEditing(null)}>
        <ApplicationForm initial={{ phone: editing.phone, department: editing.department, motivation: editing.motivation }} submitLabel="Save changes" onSubmit={save} /></Modal>}
    </div>
  );
}
