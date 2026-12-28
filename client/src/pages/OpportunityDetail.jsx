import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useFetch } from '../useFetch.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';
import { Loading, ErrorBox } from '../components/States.jsx';
import ApplicationForm from '../components/ApplicationForm.jsx';
import SlotMeter from '../components/SlotMeter.jsx';
import { campusToday, dateInput, fmtDate } from '../format.js';

export default function OpportunityDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const location = useLocation();
  const toast = useToast();
  const [applied, setApplied] = useState(false);
  const { data, loading, error, reload } = useFetch(() => api('/opportunities/' + id), [id]);

  // Show the event name in the browser tab, and restore the site title on leaving.
  useEffect(() => {
    if (data) document.title = data.opportunity.title + ' – Leafwork';
    return () => { document.title = 'Leafwork – Volunteer Opportunity Board'; };
  }, [data]);

  if (loading) return <div className="container section"><Loading /></div>;
  if (error) return <div className="container section"><ErrorBox message={error} onRetry={reload} /></div>;
  const o = data.opportunity;
  const closed = dateInput(o.deadline) < campusToday();
  const full = o.availableSlots === 0;

  async function apply(values) {
    const d = await api('/applications', { method: 'POST', body: { ...values, opportunityId: o._id } });
    toast(d.message); setApplied(true); reload();
  }

  const rows = [['Category', o.category], ['Location', o.location], ['Event date', fmtDate(o.eventDate)], ['Duration', o.duration],
    ['Volunteers required', o.totalVolunteers], ['Application deadline', fmtDate(o.deadline)]];

  return (
    <div className="container">
      <Link className="back-link" to="/opportunities">Back to all opportunities</Link>
      <div className="detail-layout">
        <article>
          <span className="tag" data-category={o.category}>{o.category}</span>
          <h1 style={{ fontSize: '1.9rem' }}>{o.title}</h1>
          <p className="org">{o.organization}</p>
          <p>{o.description}</p>
          <dl className="details">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <SlotMeter available={o.availableSlots} total={o.totalVolunteers} />
          <p className={'status' + (full ? ' full' : '')}>{closed ? 'Applications closed' : full ? 'Currently Fully Booked.' : 'Applications open'}</p>
        </article>

        <aside className="panel" aria-label="Apply">
          <h2>Apply to volunteer</h2>
          {applied ? (
            <div className="success-box"><p>Your application has been submitted successfully! Thank you for choosing to make a difference.</p>
              <Link to="/my-applications">View my applications</Link></div>
          ) : closed ? <p>The deadline has passed.</p> : full ? <p>Currently Fully Booked.</p>
          : !user ? <p><Link to="/login" state={{ from: location.pathname }}>Sign in</Link> or <Link to="/register">create a student account</Link> to apply.</p>
          : user.role !== 'student' ? <p>Organizer accounts can post opportunities but not apply. Use a student account to apply.</p>
          : <><p className="muted">Applying as {user.fullName} ({user.email})</p><ApplicationForm submitLabel="Submit application" onSubmit={apply} /></>}
        </aside>
      </div>
    </div>
  );
}