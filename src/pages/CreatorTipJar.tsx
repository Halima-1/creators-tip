// CreatorTipJar – public facing tip jar page
import React, { useState, useEffect } from 'react';
import { Star, Bell, BellOff } from 'lucide-react';
import { CreatorProfile } from '../types/profile';
import { TipButtons, TipAsset } from '../components/TipButtons';
import { QRCodeDisplay } from '../components/QRCodeDisplay';
import { TransactionFeed } from '../components/TransactionFeed';
import { PaymentModal } from '../components/PaymentModal';
import { useHorizon } from '../hooks/useHorizon';
import { useToast } from '../components/Toast';

interface TipJarProps {
  profile: CreatorProfile;
  onDashboard?: () => void;
  isOwner?: boolean;
}

export const CreatorTipJar: React.FC<TipJarProps> = ({ profile, onDashboard, isOwner }) => {
  const { payments, xlmPrice, loading, newTip, clearNewTip } = useHorizon(profile.walletAddress);
  const [modalOpen, setModalOpen] = useState(false);
  const [pendingAmount, setPendingAmount] = useState('1');
  const [pendingAsset, setPendingAsset]  = useState<TipAsset>('XLM');
  const [notifications, setNotifications] = useState(true);
  const [newTipId, setNewTipId] = useState<string | null>(null);
  const { show, ToastContainer } = useToast();

  // New tip alert
  useEffect(() => {
    if (!newTip) return;
    setNewTipId(newTip.id);
    if (notifications) {
      show(`💸 New tip! ${parseFloat(newTip.amount).toFixed(2)} ${newTip.asset}${newTip.memo ? ` – "${newTip.memo}"` : ''}`, 'success');
      // audio beep
      try {
        const ctx = new AudioContext();
        const o   = ctx.createOscillator();
        const g   = ctx.createGain();
        o.connect(g); g.connect(ctx.destination);
        o.frequency.value = 880;
        g.gain.setValueAtTime(0.18, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        o.start(); o.stop(ctx.currentTime + 0.4);
      } catch { /* ignore */ }
    }
    clearNewTip();
    setTimeout(() => setNewTipId(null), 4000);
  }, [newTip, notifications, show, clearNewTip]);

  const handleTip = (amount: string, asset: TipAsset) => {
    setPendingAmount(amount);
    setPendingAsset(asset);
    setModalOpen(true);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)' }}>
      <ToastContainer />

      {/* Hero */}
      <div
        style={{
          background: 'var(--grad-glow)',
          borderBottom: '1px solid var(--border)',
          padding: '3rem 1.5rem 2.5rem',
          textAlign: 'center',
          position: 'relative',
        }}
      >
        {/* Owner actions */}
        {isOwner && (
          <div style={{ position: 'absolute', top: '1rem', right: '1.5rem', display: 'flex', gap: '0.5rem' }}>
            <button
              id="notification-toggle"
              className="btn btn-secondary btn-sm"
              onClick={() => setNotifications(n => !n)}
              title={notifications ? 'Mute notifications' : 'Unmute notifications'}
            >
              {notifications ? <Bell size={14} /> : <BellOff size={14} />}
            </button>
            <button
              id="goto-dashboard-btn"
              className="btn btn-primary btn-sm"
              onClick={onDashboard}
            >
              Dashboard →
            </button>
          </div>
        )}

        {/* Avatar */}
        <div style={{ marginBottom: '1rem' }}>
          {profile.displayPhoto
            ? <img
                src={profile.displayPhoto}
                alt={profile.displayName}
                style={{
                  width: 96, height: 96, borderRadius: '50%', objectFit: 'cover',
                  border: '3px solid var(--purple)', boxShadow: 'var(--shadow-glow)',
                }}
              />
            : <div style={{
                display: 'inline-flex', width: 96, height: 96, borderRadius: '50%',
                background: 'var(--grad-brand)', alignItems: 'center', justifyContent: 'center',
                boxShadow: 'var(--shadow-glow)',
              }}>
                <Star size={44} color="#fff" fill="#fff" />
              </div>
          }
        </div>

        <h1 style={{ fontSize: '2rem', marginBottom: '0.4rem' }}>{profile.displayName}</h1>
        {profile.bio && <p style={{ maxWidth: 440, margin: '0 auto 0.75rem', fontSize: '0.95rem' }}>{profile.bio}</p>}
        {profile.tipMessage && (
          <div className="badge badge-purple" style={{ display: 'inline-flex', fontSize: '0.88rem' }}>
            ✨ {profile.tipMessage}
          </div>
        )}

        {/* XLM rate */}
        <div style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          1 XLM ≈ ${xlmPrice.toFixed(4)} USD
        </div>
      </div>

      {/* Body */}
      <div className="container" style={{ padding: '2rem 1.5rem', maxWidth: 900 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '1.75rem',
          }}
        >
          {/* Tip section */}
          <div className="col" style={{ gap: '1.25rem' }}>
            <div className="card">
              <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>☕ Send a Tip</h2>
              <TipButtons
                xlmPrice={xlmPrice}
                onTip={handleTip}
                acceptedAssets={profile.acceptedAssets}
              />
            </div>

            {/* QR */}
            <div className="card" style={{ textAlign: 'center' }}>
              <h3 style={{ marginBottom: '1.25rem', fontSize: '1rem' }}>📱 Scan to Tip</h3>
              <QRCodeDisplay
                creatorAddress={profile.walletAddress}
                creatorSlug={profile.slug}
                size={180}
                onCopy={() => show('Link copied!', 'success')}
              />
            </div>
          </div>

          {/* Recent tips */}
          <div className="col" style={{ gap: '1rem' }}>
            <div className="row-sb">
              <h2 style={{ fontSize: '1.2rem' }}>Recent Tips</h2>
              <div className="badge badge-emerald">
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--emerald)', display: 'inline-block', animation: 'pulse-glow 2s infinite' }} />
                Live
              </div>
            </div>
            <TransactionFeed
              payments={payments}
              xlmPrice={xlmPrice}
              loading={loading}
              limit={15}
              highlight={newTipId ?? undefined}
            />
          </div>
        </div>
      </div>

      {/* Payment modal */}
      <PaymentModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        creatorAddress={profile.walletAddress}
        amount={pendingAmount}
        asset={pendingAsset}
        onSuccess={hash => {
          show(`Tip sent! TX: ${hash.slice(0, 10)}…`, 'success');
        }}
      />
    </div>
  );
};
