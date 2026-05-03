'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { useApp } from '@/lib/store';

export default function SettingsPage() {
  const { state, dispatch } = useApp();
  const router = useRouter();

  useEffect(() => { if (!state.isAuthenticated) router.push('/login'); }, [state.isAuthenticated, router]);
  if (!state.isAuthenticated) return null;

  const update = (key, value) => dispatch({ type: 'UPDATE_SETTINGS', payload: { [key]: value } });

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <div><h2>Pengaturan</h2><p>Kelola preferensi dan akun Anda.</p></div>
        </div>

        <div className="settings-grid">
          <div className="settings-section">
            <h3>👤 Profil</h3>
            <div className="form-group">
              <label>Username</label>
              <input className="form-input" value={state.settings.username} onChange={e => update('username', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input className="form-input" value={state.settings.email} onChange={e => update('email', e.target.value)} />
            </div>
            <button className="btn btn-primary btn-sm" style={{ marginTop: 4 }}>Simpan Profil</button>
          </div>

          <div className="settings-section">
            <h3>💰 Preferensi Taruhan</h3>
            <div className="form-group">
              <label>Mata Uang</label>
              <select className="form-input" value={state.settings.currency} onChange={e => update('currency', e.target.value)}>
                <option value="IDR">IDR - Rupiah Indonesia</option>
                <option value="USD">USD - Dollar AS</option>
                <option value="EUR">EUR - Euro</option>
              </select>
            </div>
            <div className="form-group">
              <label>Default Stake (%)</label>
              <input type="number" className="form-input" value={state.settings.defaultStakePct} onChange={e => update('defaultStakePct', parseFloat(e.target.value))} />
              <span style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, display: 'block' }}>Persentase bankroll per taruhan</span>
            </div>
          </div>

          <div className="settings-section">
            <h3>🎨 Tampilan</h3>
            <div className="toggle-row">
              <div>
                <div className="toggle-label">Mode Gelap</div>
                <div className="toggle-desc">Gunakan tema gelap untuk tampilan</div>
              </div>
              <div className={`toggle-switch ${state.settings.theme === 'dark' ? 'active' : ''}`}
                onClick={() => update('theme', state.settings.theme === 'dark' ? 'light' : 'dark')} />
            </div>
            <div className="toggle-row">
              <div>
                <div className="toggle-label">Notifikasi Email</div>
                <div className="toggle-desc">Terima pemberitahuan via email</div>
              </div>
              <div className={`toggle-switch ${state.settings.emailNotif ? 'active' : ''}`}
                onClick={() => update('emailNotif', !state.settings.emailNotif)} />
            </div>
            <div className="toggle-row">
              <div>
                <div className="toggle-label">Tampilkan Odds Desimal</div>
                <div className="toggle-desc">Format odds dalam desimal</div>
              </div>
              <div className={`toggle-switch active`} />
            </div>
          </div>

          <div className="settings-section">
            <h3>⚠️ Zona Bahaya</h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>Tindakan ini tidak dapat dibatalkan. Harap berhati-hati.</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button className="btn btn-secondary btn-sm" style={{ width: 'fit-content' }}>
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>download</span>
                Ekspor Data
              </button>
              <button className="btn btn-danger btn-sm" style={{ width: 'fit-content' }}>
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>delete_forever</span>
                Hapus Akun
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
