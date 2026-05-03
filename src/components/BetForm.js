'use client';
import { useState } from 'react';
import { useApp } from '@/lib/store';

export default function BetForm({ onClose, editBet }) {
  const { state, dispatch } = useApp();
  const [form, setForm] = useState(editBet || {
    bankroll_id: state.bankrolls[0]?.id || '',
    event_name: '', sport: 'Sepakbola', bet_type: 'Moneyline',
    odds: '', stake: '', result: 'pending', notes: '',
  });

  const update = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const bet = {
      ...form,
      odds: parseFloat(form.odds),
      stake: parseFloat(form.stake),
      profit_loss: form.result === 'won' ? parseFloat(form.stake) * (parseFloat(form.odds) - 1)
                 : form.result === 'lost' ? -parseFloat(form.stake) : 0,
      placed_at: form.placed_at || new Date().toISOString(),
      settled_at: form.result !== 'pending' ? new Date().toISOString() : null,
    };
    dispatch({ type: editBet ? 'UPDATE_BET' : 'ADD_BET', payload: bet });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{editBet ? 'Edit Taruhan' : 'Tambah Taruhan Baru'}</h3>
          <button className="btn-icon" onClick={onClose}><span className="material-symbols-outlined">close</span></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Bankroll</label>
            <select className="form-input" value={form.bankroll_id} onChange={e => update('bankroll_id', e.target.value)}>
              {state.bankrolls.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Nama Event</label>
            <input className="form-input" placeholder="cth: Arsenal vs Chelsea" value={form.event_name} onChange={e => update('event_name', e.target.value)} required />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label>Olahraga</label>
              <select className="form-input" value={form.sport} onChange={e => update('sport', e.target.value)}>
                {['Sepakbola', 'Basket', 'Tenis', 'Esports', 'Casino', 'Lainnya'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Jenis Taruhan</label>
              <select className="form-input" value={form.bet_type} onChange={e => update('bet_type', e.target.value)}>
                {['Moneyline', 'Handicap', 'Over/Under', 'Parlay', 'Prop Bet', 'Lainnya'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label>Odds</label>
              <input type="number" step="0.01" className="form-input" placeholder="1.85" value={form.odds} onChange={e => update('odds', e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Jumlah Taruhan (IDR)</label>
              <input type="number" className="form-input" placeholder="500000" value={form.stake} onChange={e => update('stake', e.target.value)} required />
            </div>
          </div>
          <div className="form-group">
            <label>Status</label>
            <select className="form-input" value={form.result} onChange={e => update('result', e.target.value)}>
              <option value="pending">Menunggu</option>
              <option value="won">Menang</option>
              <option value="lost">Kalah</option>
              <option value="void">Batal</option>
            </select>
          </div>
          <div className="form-group">
            <label>Catatan (opsional)</label>
            <input className="form-input" placeholder="Catatan tambahan..." value={form.notes} onChange={e => update('notes', e.target.value)} />
          </div>
          <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} style={{ flex: 1 }}>Batal</button>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
              {editBet ? 'Simpan Perubahan' : 'Tambah Taruhan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
