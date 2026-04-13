// Dashboard – creator's protected analytics + management hub
import React, { useState } from 'react';
import {
  LayoutDashboard, Eye, Settings, QrCode, LogOut,
  RefreshCw, AlertCircle, Star,
} from 'lucide-react';
import { CreatorProfile, saveProfile, clearProfile } from '../types/profile';
import { useHorizon } from '../hooks/useHorizon';
import { useTransactions } from '../hooks/useTransactions';
import { useFreighter } from '../hooks/useFreighter';
import { WalletAuth } from '../components/WalletAuth';
import { TransactionFeed } from '../components/TransactionFeed';
import { DashboardStats } from '../components/DashboardStats';
import { QRCodeDisplay } from '../components/QRCodeDisplay';
import { useToast } from '../components/Toast';

type Tab = 'overview' | 'feed' | 'qr' | 'settings';

interface DashboardProps {
  profile: CreatorProfile;
  onViewTipJar: () => void;
  onLogout: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ profile, onViewTipJar, onLogout }) => {
  const [tab, setTab]         = useState<Tab>('overview');
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(profile.displayName);
  const [editBio,  setEditBio]  = useState(profile.bio ?? '');
  const [editMsg,  setEditMsg]  = useState(profile.tipMessage ?? '');

  const { connected } = useFreighter();
  const { payments, xlmPrice, loading, error, newTip, clearNewTip } = useHorizon(
    connected ? profile.walletAddress : null,
  );
  const stats = useTransactions(payments, xlmPrice);
  const { show, ToastContainer } = useToast();

  // New tip bubble
  React.useEffect(() => {
    if (!newTip) return;
    show(`🎉 New tip: ${parseFloat(newTip.amount).toFixed(2)} ${newTip.asset}!`, 'success');
    clearNewTip();
  }, [newTip, show, clearNewTip]);

  const saveEdits = () => {
    const updated: CreatorProfile = {
      ...profile,
      displayName: editName || profile.displayName,
      bio: editBio || undefined,
      tipMessage: editMsg || undefined,
      updatedAt: new Date().toISOString(),
    };
    saveProfile(updated);
    setEditing(false);
    show('Profile updated!', 'success');
    window.location.reload(); // refresh state
  };

  const handleLogout = () => {
    const ok = window.confirm('Sign out and clear your profile data?');
    if (ok) { clearProfile(); onLogout(); }
  };

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview',     icon: <LayoutDashboard size={16} /> },
    { id: 'feed',     label: 'Live Feed',    icon: <RefreshCw size={16} />       },
    { id: 'qr',       label: 'QR & Links',   icon: <QrCode size={16} />          },
    { id: 'settings', label: 'Settings',     icon: <Settings size={16} />        },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-base)' }}>
      <ToastContainer />

      {/* ── Top Nav ── */}
      <header style={{
        background: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border)',
        padding: '0 1.5rem',
        height: 64,
        display: 'flex', alignItems: 'center', gap: '1rem',
        position: 'sticky', top: 0, zIndex: 100,
      }}>
        <div className="row" style={{ gap: '0.6rem', flex: 1 }}>
          <div style={{
            width: 34, height: 34, borderRadius: '50%',
            background: 'var(--grad-brand)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Star size={16} color="#fff" fill="#fff" />
          </div>
          <span style={{ fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: '1.05rem' }}>
            Creator <span className="grad-text">Tip Jar</span>
          </span>
        </div>
        <div className="row" style={{ gap: '0.6rem' }}>
          <button
            id="view-tip-jar-btn"
            className="btn btn-secondary btn-sm"
            onClick={onViewTipJar}
          >
            <Eye size={14} /> View Tip Jar
          </button>
          <WalletAuth compact />
          <button
            id="dashboard-logout-btn"
            className="btn btn-icon btn-danger btn-sm"
            onClick={handleLogout}
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut size={15} />
          </button>
        </div>
      </header>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* ── Sidebar ── */}
        <aside
          className="hide-mobile"
          style={{
            width: 220,
            background: 'var(--bg-surface)',
            borderRight: '1px solid var(--border)',
            padding: '1.5rem 1rem',
            display: 'flex', flexDirection: 'column', gap: '0.35rem',
            flexShrink: 0,
          }}
        >
          {/* Creator mini card */}
          <div
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              padding: '1rem', marginBottom: '0.75rem',
              borderBottom: '1px solid var(--border)',
            }}
          >
            {profile.displayPhoto
              ? <img src={profile.displayPhoto} alt="" style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover', marginBottom: '0.5rem', border: '2px solid var(--purple)' }} />
              : <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'var(--grad-brand)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.5rem' }}>
                  <Star size={24} color="#fff" fill="#fff" />
                </div>
            }
            <p style={{ fontWeight: 700, fontSize: '0.9rem', margin: 0, textAlign: 'center' }}>
              {profile.displayName}
            </p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>Creator</p>
          </div>

          {tabs.map(t => (
            <button
              key={t.id}
              id={`nav-${t.id}`}
              onClick={() => setTab(t.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.65rem',
                padding: '0.65rem 0.9rem', borderRadius: 'var(--radius-sm)',
                border: 'none', cursor: 'pointer', width: '100%', textAlign: 'left',
                fontWeight: tab === t.id ? 600 : 400,
                fontSize: '0.88rem',
                background: tab === t.id ? 'rgba(139,92,246,0.15)' : 'transparent',
                color: tab === t.id ? 'var(--purple-light)' : 'var(--text-secondary)',
                transition: 'all 0.2s',
              }}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </aside>

        {/* ── Mobile tab bar ── */}
        <div
          className="hide-desktop"
          style={{
            position: 'fixed', bottom: 0, left: 0, right: 0,
            background: 'var(--bg-surface)', borderTop: '1px solid var(--border)',
            display: 'flex', zIndex: 99,
          }}
        >
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
                gap: '0.25rem', padding: '0.6rem 0.25rem',
                border: 'none', cursor: 'pointer', background: 'transparent',
                color: tab === t.id ? 'var(--purple-light)' : 'var(--text-muted)',
                fontSize: '0.65rem', fontWeight: tab === t.id ? 600 : 400,
              }}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* ── Main Content ── */}
        <main style={{ flex: 1, overflowY: 'auto', padding: '1.75rem 1.5rem', paddingBottom: '5rem' }}>

          {/* Not connected warning */}
          {!connected && (
            <div
              style={{
                background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)',
                borderRadius: 'var(--radius-md)', padding: '0.85rem 1.25rem',
                display: 'flex', gap: '0.65rem', alignItems: 'center', marginBottom: '1.5rem',
                fontSize: '0.88rem',
              }}
            >
              <AlertCircle size={16} color="var(--amber)" />
              <span>Connect your Freighter wallet to see live data.</span>
              <WalletAuth compact />
            </div>
          )}

          {/* Horizon error */}
          {error && (
            <div className="badge badge-rose" style={{ marginBottom: '1rem', fontSize: '0.8rem' }}>
              {error}
            </div>
          )}

          {/* ── Overview tab ── */}
          {tab === 'overview' && (
            <div className="col fade-up" style={{ gap: '1.5rem' }}>
              <div className="row-sb">
                <h2>Dashboard</h2>
                <div className="badge badge-emerald">
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--emerald)', display: 'inline-block' }} />
                  Live
                </div>
              </div>
              <DashboardStats stats={stats} payments={payments} />
            </div>
          )}

          {/* ── Feed tab ── */}
          {tab === 'feed' && (
            <div className="col fade-up" style={{ gap: '1.25rem' }}>
              <div className="row-sb">
                <h2>Live Tip Feed</h2>
                <div className="badge badge-emerald">
                  {loading && <span className="spinner" style={{ width: 10, height: 10, borderWidth: 2 }} />}
                  {payments.length} tips
                </div>
              </div>
              <TransactionFeed payments={payments} xlmPrice={xlmPrice} loading={loading} limit={50} />
            </div>
          )}

          {/* ── QR tab ── */}
          {tab === 'qr' && (
            <div className="col fade-up" style={{ gap: '1.5rem' }}>
              <h2>QR Code & Links</h2>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                  gap: '1.25rem',
                }}
              >
                {(['XLM', 'USDC'] as const).filter(a => profile.acceptedAssets.includes(a)).map(a => (
                  <div key={a} className="card">
                    <h3 style={{ marginBottom: '1.25rem', fontSize: '0.95rem' }}>
                      {a === 'XLM' ? '⭐' : '💵'} {a} QR Code
                    </h3>
                    <QRCodeDisplay
                      creatorAddress={profile.walletAddress}
                      creatorSlug={profile.slug}
                      asset={a}
                      size={160}
                    />
                  </div>
                ))}
              </div>

              {/* Tip link presets */}
              <div className="card">
                <h3 style={{ marginBottom: '1rem', fontSize: '0.95rem' }}>Quick Tip Links</h3>
                <div className="col" style={{ gap: '0.5rem' }}>
                  {['1', '5', '10', '25'].map(amt => {
                    const url = `${window.location.origin}?tip=${profile.slug}&amount=${amt}`;
                    return (
                      <div
                        key={amt}
                        className="row-sb"
                        style={{
                          background: 'var(--bg-surface)', border: '1px solid var(--border)',
                          borderRadius: 'var(--radius-sm)', padding: '0.6rem 0.85rem',
                        }}
                      >
                        <span style={{ fontSize: '0.82rem', fontFamily: 'monospace', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          ${amt} tip → {url.slice(0, 48)}…
                        </span>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => { navigator.clipboard.writeText(url); show('Copied!', 'success'); }}
                          style={{ flexShrink: 0, marginLeft: '0.5rem' }}
                        >
                          Copy
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ── Settings tab ── */}
          {tab === 'settings' && (
            <div className="col fade-up" style={{ gap: '1.5rem' }}>
              <div className="row-sb">
                <h2>Profile Settings</h2>
                {!editing && (
                  <button className="btn btn-outline btn-sm" onClick={() => setEditing(true)}>
                    Edit Profile
                  </button>
                )}
              </div>

              <div className="card">
                {!editing ? (
                  <div className="col" style={{ gap: '1rem' }}>
                    <div className="row" style={{ gap: '1rem' }}>
                      {profile.displayPhoto
                        ? <img src={profile.displayPhoto} alt="" style={{ width: 72, height: 72, borderRadius: '50%', objectFit: 'cover' }} />
                        : <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--grad-brand)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Star size={32} color="#fff" fill="#fff" /></div>
                      }
                      <div>
                        <h3>{profile.displayName}</h3>
                        <p style={{ fontSize: '0.85rem' }}>{profile.bio || '—'}</p>
                      </div>
                    </div>
                    <div className="divider" />
                    <div className="col" style={{ gap: '0.4rem', fontSize: '0.85rem' }}>
                      <div className="row-sb"><span style={{ color: 'var(--text-muted)' }}>Wallet</span><span style={{ fontFamily: 'monospace', fontSize: '0.78rem' }}>{profile.walletAddress.slice(0, 10)}…</span></div>
                      <div className="row-sb"><span style={{ color: 'var(--text-muted)' }}>Slug</span><span>/{profile.slug}</span></div>
                      <div className="row-sb"><span style={{ color: 'var(--text-muted)' }}>Assets</span><span>{profile.acceptedAssets.join(', ')}</span></div>
                      <div className="row-sb"><span style={{ color: 'var(--text-muted)' }}>Tip message</span><span>{profile.tipMessage || '—'}</span></div>
                    </div>
                  </div>
                ) : (
                  <div className="col" style={{ gap: '0.9rem' }}>
                    <div className="input-group">
                      <label className="input-label">Display Name</label>
                      <input className="input" value={editName} onChange={e => setEditName(e.target.value)} maxLength={40} />
                    </div>
                    <div className="input-group">
                      <label className="input-label">Bio</label>
                      <textarea className="input" value={editBio} onChange={e => setEditBio(e.target.value)} maxLength={160} />
                    </div>
                    <div className="input-group" style={{ marginBottom: 0 }}>
                      <label className="input-label">Tip Message</label>
                      <input className="input" value={editMsg} onChange={e => setEditMsg(e.target.value)} maxLength={80} />
                    </div>
                    <div className="row" style={{ gap: '0.6rem' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => setEditing(false)}>Cancel</button>
                      <button id="save-profile-btn" className="btn btn-primary btn-sm" onClick={saveEdits}>Save Changes</button>
                    </div>
                  </div>
                )}
              </div>

              <div className="card">
                <h3 style={{ marginBottom: '0.75rem', fontSize: '0.95rem', color: 'var(--rose)' }}>Danger Zone</h3>
                <p style={{ fontSize: '0.85rem', marginBottom: '0.85rem' }}>
                  Sign out and clear your local profile data.
                </p>
                <button
                  id="danger-logout-btn"
                  className="btn btn-danger"
                  onClick={handleLogout}
                >
                  <LogOut size={15} /> Sign Out & Clear Data
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
