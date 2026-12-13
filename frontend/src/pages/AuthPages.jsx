import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const Field = ({ label, ...props }) => (
  <label className="block text-sm">
    {label}
    <input {...props} className="mt-2 w-full rounded-2xl border border-ink/10 bg-paper px-4 py-3" />
  </label>
);

function AuthShell({ title, subtitle, children }) {
  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
      <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}>
        <p className="text-xs uppercase tracking-[0.3em] text-clay">Lumen house</p>
        <h1 className="mt-3 font-display text-5xl leading-tight sm:text-6xl">{title}</h1>
        <p className="mt-4 max-w-md text-muted">{subtitle}</p>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-[32px] border border-ink/10 bg-paper p-6 shadow-ticket sm:p-8"
      >
        {children}
      </motion.div>
    </div>
  );
}

export function LoginPage() {
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await api('/api/auth/login', { method: 'POST', body: form });
      setSession(data);
      navigate(location.state?.from || '/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AuthShell title="Come in quietly." subtitle="Your seats keep their names. Your evenings keep their light.">
      <form onSubmit={submit} className="grid gap-4">
        <Field
          label="Email"
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <Field
          label="Password"
          type="password"
          required
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        {error && <p className="text-sm text-clay">{error}</p>}
        <button type="submit" className="mt-2 rounded-full bg-clay py-3 text-paper">
          Sign in
        </button>
        <p className="text-sm text-muted">
          New here?{' '}
          <Link to="/register" className="text-ink underline">
            Create an account
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}

export function RegisterPage() {
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', adminCode: '' });
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await api('/api/auth/register', {
        method: 'POST',
        body: {
          name: form.name,
          email: form.email,
          password: form.password,
          adminCode: form.adminCode || undefined,
        },
      });
      setSession(data);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AuthShell title="Take a seat." subtitle="Register as a guest, or use a house code if you run the rooms.">
      <form onSubmit={submit} className="grid gap-4">
        <Field
          label="Name"
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <Field
          label="Email"
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <Field
          label="Password"
          type="password"
          required
          minLength={8}
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <Field
          label="Admin house code (optional)"
          value={form.adminCode}
          onChange={(e) => setForm({ ...form, adminCode: e.target.value })}
        />
        {error && <p className="text-sm text-clay">{error}</p>}
        <button type="submit" className="mt-2 rounded-full bg-ink py-3 text-paper">
          Create account
        </button>
        <p className="text-sm text-muted">
          Already have a ticket wallet?{' '}
          <Link to="/login" className="text-ink underline">
            Sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
