'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useApp } from '@/lib/store';
import { signIn, signInWithGoogle, isSupabaseConfigured } from '@/lib/supabase';

const DEMO_BANKROLLS = [
  { id: '1', name: 'Sports Utama', initial_balance: 5000000, current_balance: 7250000, currency: 'IDR', color: '#6366f1', is_active: true },
  { id: '2', name: 'Esports', initial_balance: 2000000, current_balance: 2800000, currency: 'IDR', color: '#10b981', is_active: true },
  { id: '3', name: 'Casino', initial_balance: 1000000, current_balance: 650000, currency: 'IDR', color: '#f59e0b', is_active: true },
];

const DEMO_BETS = [
  { id: '1', bankroll_id: '1', event_name: 'Arsenal vs Chelsea', sport: 'Sepakbola', bet_type: 'Handicap', odds: 1.85, stake: 500000, result: 'won', profit_loss: 425000, placed_at: '2026-05-01T10:00:00Z' },
  { id: '2', bankroll_id: '1', event_name: 'Lakers vs Warriors', sport: 'Basket', bet_type: 'Over/Under', odds: 1.92, stake: 300000, result: 'lost', profit_loss: -300000, placed_at: '2026-05-01T08:00:00Z' },
  { id: '3', bankroll_id: '2', event_name: 'T1 vs Gen.G', sport: 'Esports', bet_type: 'Moneyline', odds: 2.10, stake: 200000, result: 'won', profit_loss: 220000, placed_at: '2026-04-30T14:00:00Z' },
  { id: '4', bankroll_id: '1', event_name: 'Man United vs Liverpool', sport: 'Sepakbola', bet_type: 'Moneyline', odds: 3.20, stake: 250000, result: 'won', profit_loss: 550000, placed_at: '2026-04-29T18:00:00Z' },
  { id: '5', bankroll_id: '1', event_name: 'PSG vs Bayern', sport: 'Sepakbola', bet_type: 'Moneyline', odds: 2.40, stake: 200000, result: 'pending', profit_loss: 0, placed_at: '2026-05-03T18:00:00Z' },
];

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const { dispatch } = useApp();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (isSupabaseConfigured) {
      const { user, error: authError } = await signIn(email, password);
      if (authError) {
        setError(authError.message);
        setLoading(false);
        return;
      }
      // Auth state listener di store akan handle redirect
      router.push('/');
    } else {
      // Demo mode
      dispatch({ type: 'LOGIN', payload: { id: 'demo', email: email || 'demo@bankrollpro.com' } });
      dispatch({
        type: 'SET_DATA',
        payload: {
          bankrolls: DEMO_BANKROLLS,
          bets: DEMO_BETS,
          settings: { currency: 'IDR', theme: 'dark', defaultStakePct: 5, username: 'Demo User', email: email || 'demo@bankrollpro.com' },
        },
      });
      setTimeout(() => router.push('/'), 300);
    }
    setLoading(false);
  };

  const handleGoogleLogin = async () => {
    if (!isSupabaseConfigured) {
      handleLogin(new Event('submit'));
      return;
    }
    const { error: err } = await signInWithGoogle();
    if (err) setError(err.message);
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-logo">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 8 }}>
            <div className="sidebar-logo-icon" style={{ width: 48, height: 48, fontSize: 24 }}>B</div>
          </div>
          <h1>BankrollPro</h1>
          <p>Masuk ke akun Anda</p>
          {!isSupabaseConfigured && (
            <div style={{ marginTop: 8, padding: '8px 12px', background: 'var(--yellow-bg)', borderRadius: 8, fontSize: 12, color: 'var(--yellow)' }}>
              ⚡ Mode Demo — Supabase belum dikonfigurasi
            </div>
          )}
        </div>

        {error && <div style={{ padding: '10px 14px', background: 'var(--red-bg)', borderRadius: 8, fontSize: 13, color: 'var(--red)', marginBottom: 16 }}>{error}</div>}

        <button className="btn-google" type="button" onClick={handleGoogleLogin}>
          <svg width="18" height="18" viewBox="0 0 18 18"><path fill="#4285F4" d="M16.51 8H8.98v3h4.27c-.18 1.1-.82 2.03-1.74 2.65l2.81 2.18c1.64-1.51 2.58-3.73 2.58-6.38 0-.61-.05-1.2-.16-1.76z"/><path fill="#34A853" d="M8.98 17c2.35 0 4.33-.78 5.77-2.11l-2.81-2.18c-.78.53-1.78.84-2.96.84-2.27 0-4.19-1.53-4.88-3.6L1.2 12.12C2.63 14.97 5.57 17 8.98 17z"/><path fill="#FBBC05" d="M4.1 10.95c-.17-.53-.27-1.1-.27-1.68s.1-1.15.27-1.68L1.2 5.42C.44 6.93 0 8.64 0 10.47c0 1.83.44 3.54 1.2 5.05l2.9-2.27z"/><path fill="#EA4335" d="M8.98 3.95c1.28 0 2.43.44 3.33 1.31l2.5-2.5C13.3 1.14 11.33 0 8.98 0 5.57 0 2.63 2.03 1.2 4.88l2.9 2.27c.69-2.07 2.61-3.6 4.88-3.6z"/></svg>
          Masuk dengan Google
        </button>

        <div className="auth-divider">atau</div>

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Email</label>
            <input type="email" className="form-input" placeholder="email@contoh.com" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" className="form-input" placeholder="Masukkan password" value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 14, marginTop: 8 }} disabled={loading}>
            {loading ? 'Memproses...' : isSupabaseConfigured ? 'Masuk' : '🎮 Masuk Mode Demo'}
          </button>
        </form>

        <div className="auth-footer">
          Belum punya akun? <Link href="/register">Daftar sekarang</Link>
        </div>
      </div>
    </div>
  );
}
