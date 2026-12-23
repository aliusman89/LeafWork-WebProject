import { Link } from 'react-router-dom';
import SlotMeter from './SlotMeter.jsx';
import { fmtDate } from '../format.js';

export default function OpportunityCard({ o }) {
  const full = o.availableSlots === 0;
  return (
    <article className={'card' + (full ? ' full' : '')}>
      <div className="card-head"><span className="tag" data-category={o.category}>{o.category}</span>
        <span>{o.duration}</span>
      </div>
      <h3>{o.title}</h3>
      <p className="org">{o.organization}</p>
      <p className="desc">{o.description}</p>
      <dl className="meta">
        <div><dt>Location</dt><dd>{o.location}</dd></div>
        <div><dt>Event</dt><dd>{fmtDate(o.eventDate)}</dd></div>
        <div><dt>Apply by</dt><dd>{fmtDate(o.deadline)}</dd></div>
      </dl>
      <SlotMeter available={o.availableSlots} total={o.totalVolunteers} />
      <Link className={'btn ' + (full ? 'btn-secondary' : 'btn-primary')} to={'/opportunities/' + o._id}>View details →</Link>
    </article>
  );
}
