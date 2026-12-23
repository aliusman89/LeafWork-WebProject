import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useFetch } from '../useFetch.js';
import { Loading, ErrorBox, Empty } from '../components/States.jsx';
import OpportunityCard from '../components/OpportunityCard.jsx';
import { CATEGORIES } from '../format.js';

function savedCategory() { try { return localStorage.getItem('leafwork_category') || 'all'; } catch { return 'all'; } }

export default function Opportunities() {
  const [q, setQ] = useState('');
  const [debounced, setDebounced] = useState('');
  const [category, setCategory] = useState(savedCategory());   // non-sensitive preference kept from Assignment 2
  const [location, setLocation] = useState('all');
  const [availability, setAvailability] = useState('all');
  const [sort, setSort] = useState('date');

  useEffect(() => { const t = setTimeout(() => setDebounced(q.trim()), 300); return () => clearTimeout(t); }, [q]);
  const { data, loading, error, reload } = useFetch(
    () => api('/opportunities', { params: { q: debounced, category, location, availability, sort } }),
    [debounced, category, location, availability, sort]);

  const changeCategory = (v) => { setCategory(v); try { localStorage.setItem('leafwork_category', v); } catch { /* ignore */ } };
  const clear = () => { setQ(''); setCategory('all'); setLocation('all'); setAvailability('all'); setSort('date'); try { localStorage.removeItem('leafwork_category'); } catch { /* ignore */ } };

  return (
    <div className="container section">
      <h1 style={{ fontSize: '1.9rem' }}>Volunteering opportunities</h1>
      <form className="filters" role="search" aria-label="Search and filter opportunities" onSubmit={(e) => e.preventDefault()}>
        <div className="field grow"><label htmlFor="q">Search</label><input id="q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Title, organization or keyword" /></div>
        <div className="field"><label htmlFor="cat">Category</label>
          <select id="cat" value={category} onChange={(e) => changeCategory(e.target.value)}><option value="all">All Categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
        <div className="field"><label htmlFor="loc">Location</label>
          <select id="loc" value={location} onChange={(e) => setLocation(e.target.value)}><option value="all">All Locations</option><option>Islamabad</option><option>Rawalpindi</option><option>NUST Campus</option></select></div>
        <div className="field"><label htmlFor="avail">Availability</label>
          <select id="avail" value={availability} onChange={(e) => setAvailability(e.target.value)}><option value="all">All Opportunities</option><option value="available">Available Opportunities</option><option value="full">Fully Booked Opportunities</option></select></div>
        <div className="field"><label htmlFor="sort">Sort by</label>
          <select id="sort" value={sort} onChange={(e) => setSort(e.target.value)}><option value="date">Soonest first</option><option value="slots">Most spots left</option></select></div>
        <button type="button" className="btn btn-secondary" onClick={clear}>Clear Filters</button>
      </form>
      {loading && <Loading text="Loading opportunities…" />}
      {error && <ErrorBox message={error} onRetry={reload} />}
      {data && (data.opportunities.length === 0
        ? <Empty>No opportunities found. Try changing your search or filters.</Empty>
        : <><p className="result-count" aria-live="polite">Showing {data.opportunities.length} opportunities</p>
            <div className="grid">{data.opportunities.map((o) => <OpportunityCard key={o._id} o={o} />)}</div></>)}
    </div>
  );
}
