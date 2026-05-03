'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useApp } from '@/lib/store';
import { signUp, signInWithGoogle, isSupabaseConfigured } from '@/lib/supabase';

export default function RegisterPage() {
  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const { dispatch } = useApp();

  const handleRegister = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) { setError('Password tidak cocok!'); return; }
    setLoading(true);
    setError('');

    if (isSupabaseConfigured) {
      const { user, error: authError } = await signUp(form.email, form.password, form.username);
      if (authError) { setError(authError.message); setLoading(false); return; }
      router.push('/login');
      alert('Registrasi berhasil! Cek email untuk verifikasi.');
    } else {
      dispatch({ type: 'LOGIN', payload: { id: 'demo', email: form.email } });
      dispatch({ type: 'UPDATE_SETTINGS', payload: { username: form.username, email: form.email } });
      setTimeout(() => router.push('/'), 300);
    }
    setLoading(false);
  };

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-logo">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 8 }}>
            <div className="sidebar-logo-icon" style={{ width: 48, height: 48, fontSize: 24 }}>B</div>
          </div>
          <h1>BankrollPro</h1>
          <p>Buat akun baru Anda</p>
          {!isSupabaseConfigured && (
            <div style={{ marginTop: 8, padding: '8px 12px', background: 'var(--yellow-bg)', borderRadius: 8, fontSize: 12, color: 'var(--yellow)' }}>
              ⚡ Mode Demo — Supabase belum dikonfigurasi
            </div>
          )}
        </div>

        {error && <div style={{ padding: '10px 14px', background: 'var(--red-bg)', borderRadius: 8, fontSize: 13, color: 'var(--red)', marginBottom: 16 }}>{error}</div>}

        <button className="btn-google" type="button" onClick={async () => {
          if (!isSupabaseConfigured) return;
          const { error: err } = await signInWithGoogle();
          if (err) setError(err.message);
        }}>
          <svg width="18" height="18" viewBox="0 0 18 18"><path fill="#4285F4" d="M16.51 8H8.98v3h4.27c-.18 1.1-.82 2.03-1.74 2.65l2.81 2.18c1.64-1.51 2.58-3.73 2.58-6.38 0-.61-.05-1.2-.16-1.76z"/><path fill="#34A853" d="M8.98 17c2.35 0 4.33-.78 5.77-2.11l-2.81-2.18c-.78.53-1.78.84-2.96.84-2.27 0-4.19-1.53-4.88-3.6L1.2 12.12C2.63 14.97 5.57 17 8.98 17z"/><path fill="#FBBC05" d="M4.1 10.95c-.17-.53-.27-1.1-.27-1.68s.1-1.15.27-1.68L1.2 5.42C.44 6.93 0 8.64 0 10.47c0 1.83.44 3.54 1.2 5.05l2.9-2.27z"/><path fill="#EA4335" d="M8.98 3.95c1.28 0 2.43.44 3.33 1.31l2.5-2.5C13.3 1.14 11.33 0 8.98 0 5.57 0 2.63 2.03 1.2 4.88l2.9 2.27c.69-2.07 2.61-3.6 4.88-3.6z"/></svg>
          Daftar dengan Google
        </button>

        <div className="auth-divider">atau</div>

        <form onSubmit={handleRegister}>
          <div className="form-group">
            <label>Username</label>
            <input type="text" className="form-input" placeholder="Nama pengguna" value={form.username} onChange={e => update('username', e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" className="form-input" placeholder="email@contoh.com" value={form.email} onChange={e => update('email', e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" className="form-input" placeholder="Minimal 8 karakter" value={form.password} onChange={e => update('password', e.target.value)} required minLength={8} />
          </div>
          <div className="form-group">
            <label>Konfirmasi Password</label>
            <input type="password" className="form-input" placeholder="Ulangi password" value={form.confirmPassword} onChange={e => update('confirmPassword', e.target.value)} required />
          </div>
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 13, color: 'var(--text-secondary)', cursor: 'pointer', marginBottom: 20 }}>
            <input type="checkbox" required style={{ marginTop: 2 }} />
            <span>Saya setuju dengan <a href="#" style={{ color: 'var(--accent)' }}>Syarat & Ketentuan</a></span>
          </label>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 14 }} disabled={loading}>
            {loading ? 'Memproses...' : 'Daftar'}
          </button>
        </form>

        <div className="auth-footer">
          Sudah punya akun? <Link href="/login">Masuk</Link>
        </div>
      </div>
    </div>
  );
}
