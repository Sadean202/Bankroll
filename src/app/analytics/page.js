'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { useApp, formatCurrency } from '@/lib/store';

export default function AnalyticsPage() {
  const { state } = useApp();
  const router = useRouter();

  useEffect(() => { if (!state.isAuthenticated) router.push('/login'); }, [state.isAuthenticated, router]);
  if (!state.isAuthenticated) return null;

  const settled = state.bets.filter(b => b.result !== 'pending');
  const won = settled.filter(b => b.result === 'won');
  const lost = settled.filter(b => b.result === 'lost');
  const totalPL = settled.reduce((s, b) => s + b.profit_loss, 0);
  const totalStaked = settled.reduce((s, b) => s + b.stake, 0);
  const winRate = settled.length ? ((won.length / settled.length) * 100).toFixed(1) : 0;
  const avgOdds = settled.length ? (settled.reduce((s, b) => s + b.odds, 0) / settled.length).toFixed(2) : 0;
  const roi = totalStaked ? ((totalPL / totalStaked) * 100).toFixed(1) : 0;

  // By sport
  const sports = [...new Set(state.bets.map(b => b.sport))];
  const sportStats = sports.map(sport => {
    const bets = settled.filter(b => b.sport === sport);
    const w = bets.filter(b => b.result === 'won').length;
    const pl = bets.reduce((s, b) => s + b.profit_loss, 0);
    return { sport, total: bets.length, won: w, winRate: bets.length ? ((w / bets.length) * 100).toFixed(1) : 0, pl };
  }).sort((a, b) => b.pl - a.pl);

  // Monthly data
  const months = {};
  settled.forEach(b => {
    const m = b.placed_at?.slice(0, 7);
    if (!months[m]) months[m] = { pl: 0, bets: 0, won: 0 };
    months[m].pl += b.profit_loss;
    months[m].bets++;
    if (b.result === 'won') months[m].won++;
  });

  // Win/loss streaks
  let maxWin = 0, maxLoss = 0, curWin = 0, curLoss = 0;
  [...settled].sort((a, b) => new Date(a.placed_at) - new Date(b.placed_at)).forEach(b => {
    if (b.result === 'won') { curWin++; curLoss = 0; maxWin = Math.max(maxWin, curWin); }
    else { curLoss++; curWin = 0; maxLoss = Math.max(maxLoss, curLoss); }
  });

  // Bar chart for sports
  const maxSportPL = Math.max(...sportStats.map(s => Math.abs(s.pl)), 1);

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <div><h2>Analitik</h2><p>Analisis performa taruhan Anda secara detail.</p></div>
        </div>

        <div className="stat-grid">
          <div className="stat-card green">
            <div className="label">Total Profit/Loss</div>
            <div className="value" style={{ color: totalPL >= 0 ? 'var(--green)' : 'var(--red)' }}>{totalPL >= 0 ? '+' : ''}{formatCurrency(totalPL)}</div>
          </div>
          <div className="stat-card">
            <div className="label">Win Rate</div>
            <div className="value">{winRate}%</div>
            <div className="change" style={{ color: 'var(--text-secondary)' }}>{won.length}W / {lost.length}L</div>
          </div>
          <div className="stat-card">
            <div className="label">ROI</div>
            <div className="value" style={{ color: parseFloat(roi) >= 0 ? 'var(--green)' : 'var(--red)' }}>{roi}%</div>
          </div>
          <div className="stat-card">
            <div className="label">Rata-rata Odds</div>
            <div className="value">{avgOdds}</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
          <div className="card">
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>Streak Terbaik</h3>
            <div style={{ display: 'flex', gap: 24, marginTop: 12 }}>
              <div>
                <div style={{ fontSize: 36, fontWeight: 700, color: 'var(--green)' }}>{maxWin}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Menang Berturut</div>
              </div>
              <div>
                <div style={{ fontSize: 36, fontWeight: 700, color: 'var(--red)' }}>{maxLoss}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Kalah Berturut</div>
              </div>
            </div>
          </div>
          <div className="card">
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>Total Dipertaruhkan</h3>
            <div style={{ fontSize: 36, fontWeight: 700, marginTop: 12 }}>{formatCurrency(totalStaked)}</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>{settled.length} taruhan selesai</div>
          </div>
        </div>

        <div className="chart-container">
          <div className="chart-header"><h3>Performa per Olahraga</h3></div>
          <div className="table-container">
            <table>
              <thead><tr><th>Olahraga</th><th>Taruhan</th><th>Menang</th><th>Win Rate</th><th>Profit/Loss</th><th>Grafik</th></tr></thead>
              <tbody>
                {sportStats.map(s => (
                  <tr key={s.sport}>
                    <td style={{ fontWeight: 500 }}>{s.sport}</td>
                    <td>{s.total}</td>
                    <td>{s.won}</td>
                    <td>{s.winRate}%</td>
                    <td style={{ color: s.pl >= 0 ? 'var(--green)' : 'var(--red)', fontWeight: 600 }}>{s.pl >= 0 ? '+' : ''}{formatCurrency(s.pl)}</td>
                    <td style={{ width: 120 }}>
                      <div style={{ height: 8, background: 'var(--bg-input)', borderRadius: 4, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${(Math.abs(s.pl) / maxSportPL) * 100}%`, background: s.pl >= 0 ? 'var(--green)' : 'var(--red)', borderRadius: 4, transition: 'width 0.5s' }} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
