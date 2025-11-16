import React, { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const { login, register } = useContext(AuthContext);
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function submit(e) {
  e.preventDefault();
  setLoading(true);

  let res;
  if (isRegister) {
    res = await register(form.name, form.email, form.password);
  } else {
    res = await login(form.email, form.password);
  }

  setLoading(false);

  if (res.success) navigate('/');
  else alert(res.message || 'Error');
}


  return (
    <div className="max-w-md mx-auto mt-16">
      <div className="card">
        <h2 className="text-2xl font-semibold mb-4">{isRegister ? 'Register' : 'Login'}</h2>
        <form onSubmit={submit} className="flex flex-col gap-3">
          {isRegister && (
            <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Name" className="border p-2 rounded" />
          )}
          <input required value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="Email" type="email" className="border p-2 rounded" />
          <input required value={form.password} onChange={e => setForm({...form, password: e.target.value})} placeholder="Password" type="password" className="border p-2 rounded" />
          <button type="submit" className="btn">{loading ? 'Please wait...' : (isRegister ? 'Register' : 'Login')}</button>
        </form>
        <div className="small-muted mt-3">
          <button onClick={() => setIsRegister(!isRegister)} className="text-sky-600 underline">
            {isRegister ? 'Have an account? Login' : 'Create account'}
          </button>
        </div>
      </div>
    </div>
  );
}
