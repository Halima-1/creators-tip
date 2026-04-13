// DashboardStats – analytics cards + Recharts bar chart
import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts';
import {
  TrendingUp, Coins, Users, BarChart2, Download,
} from 'lucide-react';
import { DashboardStats as Stats } from '../hooks/useTransactions';
import { truncateAddress } from '../hooks/useTransactions';
import { exportCSV, exportJSON } from '../hooks/useTransactions';
import { StellarPayment } from '../services/stellarService';

interface DashboardStatsProps {
  stats: Stats;
  payments: StellarPayment[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius-sm)', padding: '0.5rem 0.85rem', fontSize: '0.82rem',
    }}>
      <p style={{ color: 'var(--text-muted)', marginBottom: '0.2rem' }}>{label}</p>
      <p style={{ color: 'var(--purple-light)', fontWeight: 600 }}>{payload[0].value} tips</p>
    </div>
  );
};

export const DashboardStats: React.FC<DashboardStatsProps> = ({ stats, payments }) => {
  return (
    <div className="col" style={{ gap: '1.5rem' }}>

      {/* ── Stat cards grid ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.85rem' }}>
        <div className="stat-card">
          <div className="stat-icon"><TrendingUp size={20} color="var(--purple)" /></div>
          <div className="stat-label">Total Tips</div>
          <div className="stat-value grad-text">{stats.totalTips}</div>
          <div className="stat-sub">All time</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon"><Coins size={20} color="var(--cyan)" /></div>
          <div className="stat-label">Total XLM</div>
          <div className="stat-value" style={{ color: 'var(--cyan)' }}>
            {stats.totalAmountXLM.toFixed(2)}
          </div>
          <div className="stat-sub">≈ ${stats.totalAmountUSD.toFixed(2)} USD</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon"><BarChart2 size={20} color="var(--emerald)" /></div>
          <div className="stat-label">Avg Tip</div>
          <div className="stat-value" style={{ color: 'var(--emerald)' }}>
            {stats.averageTip.toFixed(2)}
          </div>
          <div className="stat-sub">XLM per tip</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon"><Users size={20} color="var(--amber)" /></div>
          <div className="stat-label">Unique Donors</div>
          <div className="stat-value" style={{ color: 'var(--amber)' }}>
            {stats.topDonors.length}
          </div>
          <div className="stat-sub">Top supporter</div>
        </div>
      </div>

      {/* ── Bar chart ── */}
      <div className="card" style={{ padding: '1.25rem' }}>
        <h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Tips per Hour (last 24h)</h3>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={stats.hourlyCounts} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis
              dataKey="hour"
              tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              interval={3}
            />
            <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 10 }} tickLine={false} axisLine={false} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(139,92,246,0.08)' }} />
            <Bar dataKey="count" fill="var(--purple)" radius={[4, 4, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* ── Top donors ── */}
      {stats.topDonors.length > 0 && (
        <div className="card" style={{ padding: '1.25rem' }}>
          <h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>🏆 Top Supporters</h3>
          <div className="col" style={{ gap: '0.6rem' }}>
            {stats.topDonors.map((d, i) => (
              <div
                key={d.address}
                className="row-sb"
                style={{
                  background: 'var(--bg-surface)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.6rem 0.9rem',
                  border: '1px solid var(--border)',
                }}
              >
                <div className="row" style={{ gap: '0.6rem' }}>
                  <span style={{
                    width: 24, height: 24, borderRadius: '50%',
                    background: 'var(--grad-brand)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.7rem', fontWeight: 800, color: '#fff',
                  }}>
                    {i + 1}
                  </span>
                  <span style={{ fontFamily: 'monospace', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    {truncateAddress(d.address, 6)}
                  </span>
                </div>
                <span style={{ fontWeight: 700, color: 'var(--purple-light)' }}>
                  {d.amount.toFixed(2)} XLM
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Export ── */}
      {payments.length > 0 && (
        <div className="row" style={{ gap: '0.65rem' }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Export:</span>
          <button
            id="export-csv-btn"
            className="btn btn-secondary btn-sm"
            onClick={() => exportCSV(payments)}
          >
            <Download size={14} /> CSV
          </button>
          <button
            id="export-json-btn"
            className="btn btn-secondary btn-sm"
            onClick={() => exportJSON(payments)}
          >
            <Download size={14} /> JSON
          </button>
        </div>
      )}
    </div>
  );
};
