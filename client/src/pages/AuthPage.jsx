import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';
import Field from '../components/Field.jsx';

export default function AuthPage({ mode }) {
  const register = mode === 'register';
  const { login, register: doRegister } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [role, setRole] = useState('student');
  const [v, setV] = useState({ fullName: '', email: '', password: '', studentId: '', organization: '', inviteCode: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault(); setBusy(true); setErrors({}); setMessage('');
    try {
      const user = register
        ? await doRegister({ fullName: v.fullName, email: v.email, password: v.password, role,
            ...(role === 'student' ? { studentId: v.studentId } : { organization: v.organization, inviteCode: v.inviteCode }) })
        : await login({ email: v.email, password: v.password });
      toast('Welcome, ' + user.fullName + '!');
      navigate(location.state?.from || (user.role === 'organizer' ? '/organizer' : '/opportunities'), { replace: true });
    } catch (err) { setErrors(err.errors || {}); setMessage(err.message); }
    finally { setBusy(false); }
  }

  return (
    <div className="container section">
      <div className="narrow panel">
        <h1 style={{ fontSize: '1.6rem' }}>{register ? 'Create an account' : 'Sign in'}</h1>
        <p className="muted">{register ? 'Use sample details only, not real student data.' : 'Manage your applications or organize an event.'}</p>
        <form onSubmit={submit}>
          {register && (
            <div className="radio-row" role="radiogroup" aria-label="Account type">
              <label><input type="radio" name="role" checked={role === 'student'} onChange={() => setRole('student')} /> Student</label>
              <label><input type="radio" name="role" checked={role === 'organizer'} onChange={() => setRole('organizer')} /> Organizer</label>
            </div>)}
          {register && <Field label="Full name" id="fullName" error={errors.fullName}><input id="fullName" required minLength={3} maxLength={60} value={v.fullName} onChange={set('fullName')} autoComplete="name" /></Field>}
          <Field label="University email" id="email" error={errors.email}><input id="email" type="email" required value={v.email} onChange={set('email')} autoComplete="email" /></Field>
          {register && role === 'student' && <Field label="Student ID" id="studentId" error={errors.studentId}><input id="studentId" required pattern="[0-9]{5,10}" inputMode="numeric" placeholder="5 to 10 digits" value={v.studentId} onChange={set('studentId')} /></Field>}
          {register && role === 'organizer' && <>
            <Field label="Organization / society name" id="organization" error={errors.organization}><input id="organization" required value={v.organization} onChange={set('organization')} /></Field>
            <Field label="Organizer invite code" id="inviteCode" error={errors.inviteCode}><input id="inviteCode" required value={v.inviteCode} onChange={set('inviteCode')} /></Field></>}
          <Field label="Password" id="password" error={errors.password}><input id="password" type={showPassword ? 'text' : 'password'} required minLength={register ? 8 : 1} maxLength={72} value={v.password} onChange={set('password')} autoComplete={register ? 'new-password' : 'current-password'} /></Field>
          {register && <p className="muted">Use at least 8 characters.</p>}
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowPassword(!showPassword)}>
            {showPassword ? 'Hide password' : 'Show password'}
          </button>
          <p className="form-message" role="alert">{message}</p>
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</button>
        </form>
        <p style={{ marginTop: 16 }}>{register ? <>Already registered? <Link to="/login">Sign in</Link></> : <>New here? <Link to="/register">Create an account</Link></>}</p>
      </div>
    </div>
  );
}