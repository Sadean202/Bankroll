'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import BetForm from '@/components/BetForm';
import { useApp, formatCurrency } from '@/lib/store';

export default function DashboardPage() {
  const { state } = useApp();
  const router = useRouter();
  const [showBetForm, setShowBetForm] = useState(false);

  useEffect(() => { if (!state.isAuthenticated) router.push('/login'); }, [state.isAuthenticated, router]);
  if (!state.isAuthenticated) return null;

  const totalBalance = state.bankrolls.reduce((s, b) => s + b.current_balance, 0);
  const totalInitial = state.bankrolls.reduce((s, b) => s + b.initial_balance, 0);
  const totalProfit = totalBalance - totalInitial;
  const totalBets = state.bets.length;
  const wonBets = state.bets.filter(b => b.result === 'won').length;
  const winRate = totalBets > 0 ? ((wonBets / state.bets.filter(b => b.result !== 'pending').length) * 100).toFixed(1) : 0;
  const roi = totalInitial > 0 ? ((totalProfit / totalInitial) * 100).toFixed(1) : 0;

  const recentBets = [...state.bets].sort((a, b) => new Date(b.placed_at) - new Date(a.placed_at)).slice(0, 5);

  // Chart data - last 14 days
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (13 - i));
    return d.toISOString().split('T')[0];
  });
  const dailyPL = days.map(day => {
    const dayBets = state.bets.filter(b => b.placed_at && b.placed_at.startsWith(day));
    return dayBets.reduce((s, b) => s + (b.profit_loss || 0), 0);
  });
  const maxPL = Math.max(...dailyPL.map(Math.abs), 1);

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <div>
            <h2>Dashboard</h2>
            <p>Selamat datang, {state.settings.username}! Berikut ringkasan bankroll Anda.</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowBetForm(true)}>
            <span className="material-symbols-outlined">add</span>
            Tambah Taruhan
          </button>
        </div>

        <div className="stat-grid">
          <div className="stat-card">
            <div className="label">Total Bankroll</div>
            <div className="value">{formatCurrency(totalBalance)}</div>
            <div className={`change ${totalProfit >= 0 ? 'up' : 'down'}`}>
              <span className="material-symbols-outlined" style={{ fontSize: 14 }}>{totalProfit >= 0 ? 'trending_up' : 'trending_down'}</span>
              {formatCurrency(Math.abs(totalProfit))}
            </div>
          </div>
          <div className="stat-card green">
            <div className="label">Win Rate</div>
            <div className="value" style={{ color: 'var(--green)' }}>{winRate}%</div>
            <div className="change up">{wonBets} dari {state.bets.filter(b => b.result !== 'pending').length} taruhan</div>
          </div>
          <div className={`stat-card ${parseFloat(roi) >= 0 ? 'green' : 'red'}`}>
            <div className="label">ROI</div>
            <div className="value" style={{ color: parseFloat(roi) >= 0 ? 'var(--green)' : 'var(--red)' }}>{roi}%</div>
            <div className={`change ${parseFloat(roi) >= 0 ? 'up' : 'down'}`}>Return on Investment</div>
          </div>
          <div className="stat-card yellow">
            <div className="label">Taruhan Pending</div>
            <div className="value" style={{ color: 'var(--yellow)' }}>{state.bets.filter(b => b.result === 'pending').length}</div>
            <div className="change" style={{ color: 'var(--text-secondary)' }}>Menunggu hasil</div>
          </div>
        </div>

        <div className="chart-container">
          <div className="chart-header">
            <h3>Profit/Loss 14 Hari Terakhir</h3>
          </div>
          <div className="chart-bar-container">
            {dailyPL.map((val, i) => (
              <div key={i} className={`chart-bar ${val >= 0 ? 'positive' : 'negative'}`}
                style={{ height: `${(Math.abs(val) / maxPL) * 100}%` }}
                title={`${days[i]}: ${formatCurrency(val)}`} />
            ))}
          </div>
          <div className="chart-labels">
            {days.map((d, i) => <span key={i}>{new Date(d).getDate()}</span>)}
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600 }}>Taruhan Terbaru</h3>
            <button className="btn btn-secondary btn-sm" onClick={() => router.push('/history')}>Lihat Semua</button>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr><th>Event</th><th>Olahraga</th><th>Odds</th><th>Taruhan</th><th>P/L</th><th>Status</th></tr>
              </thead>
              <tbody>
                {recentBets.map(bet => (
                  <tr key={bet.id}>
                    <td style={{ fontWeight: 500 }}>{bet.event_name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{bet.sport}</td>
                    <td>{bet.odds}</td>
                    <td>{formatCurrency(bet.stake)}</td>
                    <td style={{ color: bet.profit_loss > 0 ? 'var(--green)' : bet.profit_loss < 0 ? 'var(--red)' : 'var(--text-secondary)', fontWeight: 600 }}>
                      {bet.profit_loss > 0 ? '+' : ''}{formatCurrency(bet.profit_loss)}
                    </td>
                    <td><span className={`badge ${bet.result}`}>{bet.result === 'won' ? 'Menang' : bet.result === 'lost' ? 'Kalah' : bet.result === 'pending' ? 'Pending' : 'Batal'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {showBetForm && <BetForm onClose={() => setShowBetForm(false)} />}
      </main>
    </div>
  );
}
