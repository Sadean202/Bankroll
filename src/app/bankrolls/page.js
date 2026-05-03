'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { useApp, formatCurrency } from '@/lib/store';

function BankrollForm({ onClose, editBankroll }) {
  const { dispatch } = useApp();
  const [form, setForm] = useState(editBankroll || {
    name: '', initial_balance: '', current_balance: '', currency: 'IDR', color: '#6366f1', is_active: true,
  });
  const update = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const handleSubmit = (e) => {
    e.preventDefault();
    const data = { ...form, initial_balance: parseFloat(form.initial_balance), current_balance: parseFloat(form.current_balance || form.initial_balance) };
    dispatch({ type: editBankroll ? 'UPDATE_BANKROLL' : 'ADD_BANKROLL', payload: data });
    onClose();
  };
  const colors = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#ec4899', '#8b5cf6', '#14b8a6'];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{editBankroll ? 'Edit Bankroll' : 'Buat Bankroll Baru'}</h3>
          <button className="btn-icon" onClick={onClose}><span className="material-symbols-outlined">close</span></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nama Bankroll</label>
            <input className="form-input" placeholder="cth: Sports Utama" value={form.name} onChange={e => update('name', e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Saldo Awal (IDR)</label>
            <input type="number" className="form-input" placeholder="5000000" value={form.initial_balance} onChange={e => update('initial_balance', e.target.value)} required />
          </div>
          {editBankroll && (
            <div className="form-group">
              <label>Saldo Saat Ini (IDR)</label>
              <input type="number" className="form-input" value={form.current_balance} onChange={e => update('current_balance', e.target.value)} />
            </div>
          )}
          <div className="form-group">
            <label>Warna</label>
            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              {colors.map(c => (
                <div key={c} onClick={() => update('color', c)} style={{
                  width: 32, height: 32, borderRadius: 8, background: c, cursor: 'pointer',
                  border: form.color === c ? '3px solid white' : '3px solid transparent',
                  transition: 'all 0.2s',
                }} />
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} style={{ flex: 1 }}>Batal</button>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>{editBankroll ? 'Simpan' : 'Buat Bankroll'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function BankrollsPage() {
  const { state, dispatch } = useApp();
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [editBankroll, setEditBankroll] = useState(null);

  useEffect(() => { if (!state.isAuthenticated) router.push('/login'); }, [state.isAuthenticated, router]);
  if (!state.isAuthenticated) return null;

  const totalBalance = state.bankrolls.reduce((s, b) => s + b.current_balance, 0);

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <div>
            <h2>Bankroll</h2>
            <p>Total: {formatCurrency(totalBalance)} · {state.bankrolls.length} bankroll aktif</p>
          </div>
          <button className="btn btn-primary" onClick={() => { setEditBankroll(null); setShowForm(true); }}>
            <span className="material-symbols-outlined">add</span>
            Buat Bankroll
          </button>
        </div>

        <div className="bankroll-grid">
          {state.bankrolls.map(b => {
            const pct = b.initial_balance > 0 ? (b.current_balance / b.initial_balance) * 100 : 100;
            const profit = b.current_balance - b.initial_balance;
            const betCount = state.bets.filter(bet => bet.bankroll_id === b.id).length;
            return (
              <div key={b.id} className="bankroll-card">
                <div className="bankroll-indicator" style={{ background: b.color }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div className="bankroll-name">{b.name}</div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button className="btn-icon" onClick={() => { setEditBankroll(b); setShowForm(true); }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 16 }}>edit</span>
                    </button>
                    <button className="btn-icon" onClick={() => { if (confirm('Hapus bankroll ini?')) dispatch({ type: 'DELETE_BANKROLL', payload: b.id }); }} style={{ color: 'var(--red)' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 16 }}>delete</span>
                    </button>
                  </div>
                </div>
                <div className="bankroll-balance">{formatCurrency(b.current_balance)}</div>
                <div className="bankroll-meta">
                  <span style={{ color: profit >= 0 ? 'var(--green)' : 'var(--red)', fontWeight: 600 }}>
                    {profit >= 0 ? '+' : ''}{formatCurrency(profit)} ({((profit / (b.initial_balance || 1)) * 100).toFixed(1)}%)
                  </span>
                  <span>{betCount} taruhan</span>
                </div>
                <div className="bankroll-progress">
                  <div className="bankroll-progress-bar" style={{ width: `${Math.min(pct, 200)}%`, background: `linear-gradient(90deg, ${b.color}, ${b.color}88)`, maxWidth: '100%' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 11, color: 'var(--text-muted)' }}>
                  <span>Modal: {formatCurrency(b.initial_balance)}</span>
                  <span>{pct.toFixed(0)}%</span>
                </div>
              </div>
            );
          })}
        </div>

        {showForm && <BankrollForm onClose={() => setShowForm(false)} editBankroll={editBankroll} />}
      </main>
    </div>
  );
}
