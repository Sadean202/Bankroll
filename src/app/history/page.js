'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import BetForm from '@/components/BetForm';
import { useApp, formatCurrency } from '@/lib/store';

export default function HistoryPage() {
  const { state, dispatch } = useApp();
  const router = useRouter();
  const [showBetForm, setShowBetForm] = useState(false);
  const [editBet, setEditBet] = useState(null);
  const [filterSport, setFilterSport] = useState('');
  const [filterResult, setFilterResult] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => { if (!state.isAuthenticated) router.push('/login'); }, [state.isAuthenticated, router]);
  if (!state.isAuthenticated) return null;

  const sports = [...new Set(state.bets.map(b => b.sport))];

  const filtered = state.bets
    .filter(b => !filterSport || b.sport === filterSport)
    .filter(b => !filterResult || b.result === filterResult)
    .filter(b => !search || b.event_name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => new Date(b.placed_at) - new Date(a.placed_at));

  const handleEdit = (bet) => { setEditBet(bet); setShowBetForm(true); };
  const handleDelete = (id) => { if (confirm('Hapus taruhan ini?')) dispatch({ type: 'DELETE_BET', payload: id }); };

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <div>
            <h2>Riwayat Taruhan</h2>
            <p>{filtered.length} taruhan ditemukan</p>
          </div>
          <button className="btn btn-primary" onClick={() => { setEditBet(null); setShowBetForm(true); }}>
            <span className="material-symbols-outlined">add</span>
            Tambah Taruhan
          </button>
        </div>

        <div className="filter-bar">
          <input className="form-input" placeholder="🔍 Cari event..." value={search} onChange={e => setSearch(e.target.value)} style={{ minWidth: 250 }} />
          <select className="form-input" value={filterSport} onChange={e => setFilterSport(e.target.value)}>
            <option value="">Semua Olahraga</option>
            {sports.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="form-input" value={filterResult} onChange={e => setFilterResult(e.target.value)}>
            <option value="">Semua Status</option>
            <option value="won">Menang</option>
            <option value="lost">Kalah</option>
            <option value="pending">Pending</option>
          </select>
        </div>

        <div className="card" style={{ padding: 0 }}>
          <div className="table-container">
            <table>
              <thead>
                <tr><th>Tanggal</th><th>Event</th><th>Olahraga</th><th>Jenis</th><th>Odds</th><th>Taruhan</th><th>P/L</th><th>Status</th><th>Aksi</th></tr>
              </thead>
              <tbody>
                {filtered.map(bet => (
                  <tr key={bet.id}>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{new Date(bet.placed_at).toLocaleDateString('id-ID')}</td>
                    <td style={{ fontWeight: 500 }}>{bet.event_name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{bet.sport}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{bet.bet_type}</td>
                    <td>{bet.odds}</td>
                    <td>{formatCurrency(bet.stake)}</td>
                    <td style={{ color: bet.profit_loss > 0 ? 'var(--green)' : bet.profit_loss < 0 ? 'var(--red)' : 'var(--text-secondary)', fontWeight: 600 }}>
                      {bet.profit_loss > 0 ? '+' : ''}{formatCurrency(bet.profit_loss)}
                    </td>
                    <td><span className={`badge ${bet.result}`}>{bet.result === 'won' ? 'Menang' : bet.result === 'lost' ? 'Kalah' : bet.result === 'pending' ? 'Pending' : 'Batal'}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="btn-icon" onClick={() => handleEdit(bet)} title="Edit"><span className="material-symbols-outlined" style={{ fontSize: 16 }}>edit</span></button>
                        <button className="btn-icon" onClick={() => handleDelete(bet.id)} title="Hapus" style={{ color: 'var(--red)' }}><span className="material-symbols-outlined" style={{ fontSize: 16 }}>delete</span></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {showBetForm && <BetForm onClose={() => setShowBetForm(false)} editBet={editBet} />}
      </main>
    </div>
  );
}
