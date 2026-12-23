import { Link } from 'react-router-dom';
import SlotMeter from './SlotMeter.jsx';
import { fmtDate } from '../format.js';

export default function OpportunityCard({ o }) {
  const full = o.availableSlots === 0;
  return (
    <article className={'card' + (full ? ' full' : '')}>
      <span className="tag">{o.category}</span>
      <h3>{o.title}</h3>
      <p className="org">{o.organization}</p>
      <p className="desc">{o.description}</p>
      <SlotMeter available={o.availableSlots} total={o.totalVolunteers} />
      <dl className="meta">
        <div><dt>Location</dt><dd>{o.location}</dd></div>
        <div><dt>Date</dt><dd>{fmtDate(o.eventDate)}</dd></div>
      </dl>
      <Link className={'btn ' + (full ? 'btn-secondary' : 'btn-primary')} to={'/opportunities/' + o._id}>View Details</Link>
    </article>
  );
}
