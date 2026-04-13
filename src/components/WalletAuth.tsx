// WalletAuth – Freighter connect button + account pill
import React from 'react';
import { Wallet, LogOut, RefreshCw, ExternalLink, AlertCircle } from 'lucide-react';
import { useFreighter } from '../hooks/useFreighter';
import { truncateAddress } from '../hooks/useTransactions';

interface WalletAuthProps {
  onConnected?: (publicKey: string) => void;
  compact?: boolean;
}

export const WalletAuth: React.FC<WalletAuthProps> = ({ onConnected, compact }) => {
  const { connected, publicKey, network, loading, error, connect, disconnect } = useFreighter();

  const handleConnect = async () => {
    const ok = await connect();
    if (ok && publicKey && onConnected) onConnected(publicKey);
  };

  if (loading) {
    return (
      <button className="btn btn-secondary" disabled>
        <span className="spinner" /> Connecting…
      </button>
    );
  }

  if (connected && publicKey) {
    return (
      <div className="row">
        {!compact && (
          <div className="badge badge-emerald" style={{ fontSize: '0.78rem' }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--emerald)', display: 'inline-block' }} />
            {network === 'TESTNET' ? 'Testnet' : 'Mainnet'}
          </div>
        )}
        <div
          className="btn btn-secondary"
          style={{ gap: '0.5rem', cursor: 'default', fontSize: '0.85rem', fontFamily: 'monospace' }}
          title={publicKey}
        >
          <Wallet size={15} />
          {truncateAddress(publicKey, 5)}
          <a
            href={`https://stellar.expert/explorer/testnet/account/${publicKey}`}
            target="_blank"
            rel="noopener noreferrer"
            title="View on Stellar Expert"
            style={{ color: 'var(--text-muted)', lineHeight: 1 }}
            onClick={e => e.stopPropagation()}
          >
            <ExternalLink size={12} />
          </a>
        </div>
        <button
          id="wallet-disconnect-btn"
          className="btn btn-icon btn-secondary"
          onClick={disconnect}
          title="Disconnect wallet"
          aria-label="Disconnect wallet"
        >
          <LogOut size={16} />
        </button>
      </div>
    );
  }

  return (
    <div className="col" style={{ gap: '0.4rem' }}>
      <button
        id="wallet-connect-btn"
        className="btn btn-primary"
        onClick={handleConnect}
        disabled={loading}
      >
        <Wallet size={17} />
        Connect Freighter
      </button>
      {error && (
        <div className="row" style={{ gap: '0.35rem', fontSize: '0.78rem', color: 'var(--rose)' }}>
          <AlertCircle size={13} />
          {error.includes('not available')
            ? 'Freighter not installed – '
            : error}
          {error.includes('not available') && (
            <a
              href="https://www.freighter.app/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Get it here
            </a>
          )}
          <button
            className="btn btn-icon btn-secondary btn-sm"
            onClick={handleConnect}
            title="Retry"
            style={{ padding: '0.2rem' }}
          >
            <RefreshCw size={12} />
          </button>
        </div>
      )}
    </div>
  );
};
