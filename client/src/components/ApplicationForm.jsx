import { useState } from 'react';
import Field from './Field.jsx';

// Used both to apply and to edit an application. onSubmit(values) may throw an ApiError.
export default function ApplicationForm({ initial = { phone: '', department: '', motivation: '' }, submitLabel, onSubmit }) {
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErrors({}); setMessage('');
    try { await onSubmit(v); }
    catch (err) { setErrors(err.errors || {}); setMessage(err.message); }
    finally { setBusy(false); }
  }

  return (
    <form onSubmit={submit}>
      <Field label="Contact number" id="phone" error={errors.phone}>
        <input id="phone" type="tel" required value={v.phone} onChange={set('phone')} placeholder="0300-1234567" pattern="(\+92|0)3[0-9]{2}-?[0-9]{7}" autoComplete="tel" />
      </Field>
      <Field label="University / Department" id="department" error={errors.department}>
        <input id="department" required minLength={3} maxLength={80} value={v.department} onChange={set('department')} />
      </Field>
      <Field label="Why do you want to volunteer?" id="motivation" error={errors.motivation}>
        <textarea id="motivation" rows={4} required minLength={20} maxLength={400} value={v.motivation} onChange={set('motivation')} />
        <small className="muted">{v.motivation.length}/400 characters</small>
      </Field>
      <p className="form-message" role="alert">{message}</p>
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : submitLabel}</button>
    </form>
  );
}