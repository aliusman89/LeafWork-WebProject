export default function SlotMeter({ available, total }) {
  const full = available === 0;
  const pct = total ? Math.round(((total - available) / total) * 100) : 0;
  return (
    <div className="slots">
      <div className="meter" aria-hidden="true"><span style={{ width: pct + '%' }} /></div>
      <p className={full ? 'slots-full' : available <= 5 ? 'slots-low' : ''}>{full ? 'Fully booked' : `${available} of ${total} spots left`}</p>
    </div>
  );
}
