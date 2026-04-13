// TransactionFeed – live incoming tips list
import React from 'react';
import { ArrowDownLeft, Clock, MessageSquare } from 'lucide-react';
import { StellarPayment } from '../services/stellarService';
import { truncateAddress } from '../hooks/useTransactions';

interface TransactionFeedProps {
  payments: StellarPayment[];
  xlmPrice: number;
  loading?: boolean;
  limit?: number;
  highlight?: string; // tx id to highlight (new tip)
}

function timeAgo(dateStr: string): string {
  const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
  if (diff < 60)   return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400)return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

const ASSET_COLORS: Record<string, string> = {
  XLM:  'var(--purple)',
  USDC: 'var(--cyan)',
};

export const TransactionFeed: React.FC<TransactionFeedProps> = ({
  payments,
  xlmPrice,
  loading,
  limit = 20,
  highlight,
}) => {
  const displayed = payments.slice(0, limit);

  if (loading && !displayed.length) {
    return (
      <div className="col" style={{ gap: '0.75rem' }}>
        {[...Array(4)].map((_, i) => (
          <div key={i} className="skeleton" style={{ height: 70, borderRadius: 'var(--radius-md)' }} />
        ))}
      </div>
    );
  }

  if (!displayed.length) {
    return (
      <div
        style={{
          textAlign: 'center',
          padding: '2.5rem 1rem',
          color: 'var(--text-muted)',
          border: '1px dashed var(--border)',
          borderRadius: 'var(--radius-lg)',
        }}
      >
        <ArrowDownLeft size={32} style={{ opacity: 0.3, marginBottom: '0.75rem' }} />
        <p style={{ fontSize: '0.9rem' }}>No tips yet. Share your tip jar to get started!</p>
      </div>
    );
  }

  return (
    <div className="col" style={{ gap: '0.6rem' }}>
      {displayed.map((p, idx) => {
        const isNew        = p.id === highlight;
        const amountNum    = parseFloat(p.amount);
        const usdVal       = p.asset === 'XLM' ? (amountNum * xlmPrice).toFixed(2) : amountNum.toFixed(2);
        const assetColor   = ASSET_COLORS[p.asset] ?? 'var(--text-secondary)';
        const donorDisplay = p.memo?.split(':')[0]?.trim() || truncateAddress(p.from, 5);

        return (
          <div
            key={p.id}
            style={{
              background: isNew ? 'rgba(139,92,246,0.1)' : 'var(--bg-surface)',
              border: `1px solid ${isNew ? 'var(--purple)' : 'var(--border)'}`,
              borderRadius: 'var(--radius-md)',
              padding: '0.9rem 1.1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.85rem',
              animation: isNew ? 'slideIn 0.4s ease' : `fadeUp 0.3s ${idx * 0.04}s ease both`,
              transition: 'border-color 0.3s',
            }}
            aria-label={`Tip from ${donorDisplay}`}
          >
            {/* Icon */}
            <div
              style={{
                width: 38, height: 38, borderRadius: '50%',
                background: `${assetColor}22`,
                border: `1px solid ${assetColor}44`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <ArrowDownLeft size={16} color={assetColor} />
            </div>

            {/* Info */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="row-sb" style={{ marginBottom: '0.2rem' }}>
                <span style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-primary)' }}>
                  {donorDisplay}
                </span>
                <span style={{ fontWeight: 700, color: assetColor, fontSize: '0.9rem' }}>
                  {amountNum.toFixed(2)} {p.asset}
                </span>
              </div>
              <div className="row-sb">
                <div className="row" style={{ gap: '0.4rem', flex: 1, minWidth: 0 }}>
                  {p.memo && p.memo.includes(':') && (
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', gap: '0.25rem', alignItems: 'center', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      <MessageSquare size={11} /> {p.memo.split(':').slice(1).join(':').trim()}
                    </span>
                  )}
                </div>
                <div className="row" style={{ gap: '0.3rem', flexShrink: 0 }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>${usdVal}</span>
                  <span style={{ color: 'var(--border)' }}>·</span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', gap: '0.2rem', alignItems: 'center' }}>
                    <Clock size={10} /> {timeAgo(p.timestamp)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
