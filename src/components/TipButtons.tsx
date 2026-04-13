// TipButtons – customisable XLM/USDC tip amount buttons
import React, { useState } from 'react';
import { Zap, DollarSign } from 'lucide-react';

export type TipAsset = 'XLM' | 'USDC';

interface TipButtonsProps {
  xlmPrice: number;
  onTip: (amount: string, asset: TipAsset) => void;
  loading?: boolean;
  acceptedAssets?: TipAsset[];
}

const PRESETS: { label: string; xlm: number; usdc: number }[] = [
  { label: '$1',   xlm: 9,   usdc: 1   },
  { label: '$5',   xlm: 45,  usdc: 5   },
  { label: '$10',  xlm: 90,  usdc: 10  },
  { label: '$25',  xlm: 225, usdc: 25  },
];

export const TipButtons: React.FC<TipButtonsProps> = ({
  xlmPrice,
  onTip,
  loading,
  acceptedAssets = ['XLM', 'USDC'],
}) => {
  const [asset, setAsset] = useState<TipAsset>(acceptedAssets[0] ?? 'XLM');
  const [custom, setCustom] = useState('');
  const [selected, setSelected] = useState<number | null>(null);

  const handlePreset = (idx: number) => {
    if (loading) return;
    setSelected(idx);
    setCustom('');
    const p = PRESETS[idx];
    const amount = asset === 'XLM'
      ? (xlmPrice > 0 ? (p.usdc / xlmPrice).toFixed(2) : String(p.xlm))
      : String(p.usdc);
    onTip(amount, asset);
  };

  const handleCustom = () => {
    if (!custom || isNaN(Number(custom))) return;
    setSelected(null);
    onTip(custom, asset);
  };

  return (
    <div className="col" style={{ gap: '1.1rem' }}>
      {/* Asset toggle */}
      {acceptedAssets.length > 1 && (
        <div
          style={{
            display: 'flex',
            background: 'var(--bg-surface)',
            borderRadius: 'var(--radius-md)',
            padding: '4px',
            border: '1px solid var(--border)',
          }}
        >
          {acceptedAssets.map(a => (
            <button
              key={a}
              id={`asset-toggle-${a.toLowerCase()}`}
              onClick={() => { setAsset(a); setSelected(null); }}
              style={{
                flex: 1,
                padding: '0.55rem',
                borderRadius: 'calc(var(--radius-md) - 4px)',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.88rem',
                transition: 'all 0.2s',
                background: asset === a ? 'var(--grad-brand)' : 'transparent',
                color: asset === a ? '#fff' : 'var(--text-muted)',
              }}
            >
              {a === 'XLM' ? '⭐ XLM' : '💵 USDC'}
            </button>
          ))}
        </div>
      )}

      {/* Preset buttons */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.65rem' }}>
        {PRESETS.map((p, idx) => {
          const amount = asset === 'XLM'
            ? (xlmPrice > 0 ? (p.usdc / xlmPrice).toFixed(1) : String(p.xlm))
            : String(p.usdc);
          return (
            <button
              key={idx}
              id={`tip-btn-${p.label.replace('$', '')}`}
              className={`btn ${selected === idx ? 'btn-primary' : 'btn-secondary'}`}
              style={{
                flexDirection: 'column',
                gap: '0.2rem',
                padding: '0.9rem 0.5rem',
                height: 'auto',
              }}
              onClick={() => handlePreset(idx)}
              disabled={!!loading}
              aria-label={`Tip ${p.label} as ${asset}`}
            >
              <span style={{ fontSize: '1rem', fontWeight: 700 }}>{p.label}</span>
              <span style={{ fontSize: '0.72rem', opacity: 0.7 }}>{amount} {asset}</span>
            </button>
          );
        })}
      </div>

      {/* Custom amount */}
      <div className="row" style={{ gap: '0.6rem' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <span style={{
            position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)',
            color: 'var(--text-muted)', pointerEvents: 'none',
          }}>
            {asset === 'USDC' ? <DollarSign size={15} /> : <Zap size={15} />}
          </span>
          <input
            id="custom-tip-input"
            className="input"
            type="number"
            min="0.01"
            step="0.01"
            placeholder={`Custom ${asset} amount`}
            value={custom}
            onChange={e => { setCustom(e.target.value); setSelected(null); }}
            onKeyDown={e => e.key === 'Enter' && handleCustom()}
            style={{ paddingLeft: '2.2rem' }}
          />
        </div>
        <button
          id="custom-tip-submit-btn"
          className="btn btn-primary"
          onClick={handleCustom}
          disabled={!custom || !!loading}
          style={{ flexShrink: 0 }}
        >
          {loading ? <span className="spinner" /> : 'Tip'}
        </button>
      </div>
    </div>
  );
};
