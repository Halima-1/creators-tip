// Setup page – creator onboarding form
import React, { useState, useRef } from 'react';
import { User, Camera, Wallet, ArrowRight, Star, Globe } from 'lucide-react';
import { useFreighter } from '../hooks/useFreighter';
import { WalletAuth } from '../components/WalletAuth';
import { CreatorProfile, saveProfile, slugify } from '../types/profile';

interface SetupProps {
  onComplete: (profile: CreatorProfile) => void;
}

export const Setup: React.FC<SetupProps> = ({ onComplete }) => {
  const { connected, publicKey } = useFreighter();
  const [step, setStep]    = useState(1);
  const [name, setName]    = useState('');
  const [bio, setBio]      = useState('');
  const [msg, setMsg]      = useState('');
  const [photo, setPhoto]  = useState('');
  const [assets, setAssets] = useState<('XLM' | 'USDC')[]>(['XLM', 'USDC']);
  const [err, setErr]      = useState('');
  const fileRef            = useRef<HTMLInputElement>(null);

  const toggleAsset = (a: 'XLM' | 'USDC') => {
    setAssets(prev =>
      prev.includes(a) ? (prev.length > 1 ? prev.filter(x => x !== a) : prev) : [...prev, a],
    );
  };

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhoto(reader.result as string);
    reader.readAsDataURL(file);
  };

  const finish = () => {
    if (!name.trim()) { setErr('Please enter a display name.'); return; }
    if (!connected || !publicKey) { setErr('Please connect your Freighter wallet first.'); return; }
    const profile: CreatorProfile = {
      id: crypto.randomUUID(),
      walletAddress: publicKey,
      displayName: name.trim(),
      displayPhoto: photo || undefined,
      bio: bio.trim() || undefined,
      tipMessage: msg.trim() || undefined,
      acceptedAssets: assets,
      slug: slugify(name.trim()),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveProfile(profile);
    onComplete(profile);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg-base)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem 1rem',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background glow */}
      <div style={{
        position: 'absolute', top: '-20%', left: '50%', transform: 'translateX(-50%)',
        width: '60vw', height: '60vw', maxWidth: 600, maxHeight: 600,
        background: 'radial-gradient(circle, rgba(139,92,246,0.18) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{ width: '100%', maxWidth: 520, position: 'relative' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 64, height: 64, borderRadius: '50%',
            background: 'var(--grad-brand)', boxShadow: 'var(--shadow-glow)',
            marginBottom: '1rem', animation: 'float 3s ease-in-out infinite',
          }}>
            <Star size={30} color="#fff" fill="#fff" />
          </div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.35rem' }}>
            Creator <span className="grad-text">Tip Jar</span>
          </h1>
          <p style={{ fontSize: '0.9rem' }}>Set up your Stellar tip jar in seconds</p>
        </div>

        {/* Progress */}
        <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1.75rem' }}>
          {[1, 2, 3].map(s => (
            <div key={s} style={{
              flex: 1, height: 4, borderRadius: 2,
              background: s <= step ? 'var(--grad-brand)' : 'var(--border)',
              transition: 'background 0.4s',
            }} />
          ))}
        </div>

        <div className="card fade-up">

          {/* Step 1 – Connect wallet */}
          {step === 1 && (
            <div className="col" style={{ gap: '1.25rem' }}>
              <div>
                <div className="badge badge-purple" style={{ marginBottom: '0.75rem' }}>Step 1 of 3</div>
                <h2 style={{ fontSize: '1.5rem' }}>Connect Your Wallet</h2>
                <p style={{ fontSize: '0.88rem', marginTop: '0.35rem' }}>
                  Connect Freighter to securely link your Stellar address to your tip jar.
                </p>
              </div>

              <div
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '1rem',
                }}
              >
                <Wallet size={40} color="var(--purple)" />
                <WalletAuth />
                {connected && publicKey && (
                  <div className="badge badge-emerald">Wallet connected ✓</div>
                )}
              </div>

              <button
                id="setup-next-1"
                className="btn btn-primary btn-lg"
                style={{ justifyContent: 'center' }}
                onClick={() => {
                  if (!connected) { setErr('Please connect your wallet first.'); return; }
                  setErr(''); setStep(2);
                }}
              >
                Continue <ArrowRight size={18} />
              </button>
              {err && <p style={{ color: 'var(--rose)', fontSize: '0.85rem' }}>{err}</p>}
            </div>
          )}

          {/* Step 2 – Profile */}
          {step === 2 && (
            <div className="col" style={{ gap: '1.1rem' }}>
              <div>
                <div className="badge badge-purple" style={{ marginBottom: '0.75rem' }}>Step 2 of 3</div>
                <h2 style={{ fontSize: '1.5rem' }}>Your Creator Profile</h2>
                <p style={{ fontSize: '0.88rem', marginTop: '0.35rem' }}>
                  This appears on your public tip jar page.
                </p>
              </div>

              {/* Photo */}
              <div className="col" style={{ alignItems: 'center', gap: '0.75rem' }}>
                <div
                  style={{
                    width: 88, height: 88, borderRadius: '50%',
                    border: '2px solid var(--border)',
                    overflow: 'hidden', cursor: 'pointer', position: 'relative',
                    background: 'var(--bg-surface)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                  onClick={() => fileRef.current?.click()}
                >
                  {photo
                    ? <img src={photo} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <User size={36} color="var(--text-muted)" />}
                  <div style={{
                    position: 'absolute', inset: 0,
                    background: 'rgba(0,0,0,0.45)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    opacity: 0, transition: 'opacity 0.2s',
                  }}
                    onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
                    onMouseLeave={e => (e.currentTarget.style.opacity = '0')}
                  >
                    <Camera size={20} color="#fff" />
                  </div>
                </div>
                <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhoto} />
                <button className="btn btn-secondary btn-sm" onClick={() => fileRef.current?.click()}>
                  <Camera size={13} /> Upload Photo
                </button>
              </div>

              <div className="input-group">
                <label className="input-label" htmlFor="setup-name">Display Name *</label>
                <input
                  id="setup-name"
                  className="input"
                  placeholder="Your creator name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  maxLength={40}
                />
              </div>
              <div className="input-group">
                <label className="input-label" htmlFor="setup-bio">Bio</label>
                <textarea
                  id="setup-bio"
                  className="input"
                  placeholder="Tell supporters about yourself…"
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  maxLength={160}
                />
              </div>
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label className="input-label" htmlFor="setup-msg">Tip Message</label>
                <input
                  id="setup-msg"
                  className="input"
                  placeholder='e.g. "Thanks for the support! 🙌"'
                  value={msg}
                  onChange={e => setMsg(e.target.value)}
                  maxLength={80}
                />
              </div>

              <div className="row" style={{ gap: '0.65rem', marginTop: '0.25rem' }}>
                <button className="btn btn-secondary" onClick={() => setStep(1)}>Back</button>
                <button
                  id="setup-next-2"
                  className="btn btn-primary"
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => {
                    if (!name.trim()) { setErr('Please enter a display name.'); return; }
                    setErr(''); setStep(3);
                  }}
                >
                  Continue <ArrowRight size={16} />
                </button>
              </div>
              {err && <p style={{ color: 'var(--rose)', fontSize: '0.85rem' }}>{err}</p>}
            </div>
          )}

          {/* Step 3 – Asset preferences */}
          {step === 3 && (
            <div className="col" style={{ gap: '1.25rem' }}>
              <div>
                <div className="badge badge-purple" style={{ marginBottom: '0.75rem' }}>Step 3 of 3</div>
                <h2 style={{ fontSize: '1.5rem' }}>Accepted Currencies</h2>
                <p style={{ fontSize: '0.88rem', marginTop: '0.35rem' }}>
                  Choose which Stellar assets you'll accept as tips.
                </p>
              </div>

              <div className="col" style={{ gap: '0.65rem' }}>
                {(['XLM', 'USDC'] as const).map(a => (
                  <button
                    key={a}
                    id={`asset-select-${a.toLowerCase()}`}
                    onClick={() => toggleAsset(a)}
                    style={{
                      background: assets.includes(a) ? 'rgba(139,92,246,0.12)' : 'var(--bg-surface)',
                      border: `1.5px solid ${assets.includes(a) ? 'var(--purple)' : 'var(--border)'}`,
                      borderRadius: 'var(--radius-md)',
                      padding: '1rem 1.25rem',
                      cursor: 'pointer',
                      display: 'flex', alignItems: 'center', gap: '0.85rem',
                      transition: 'all 0.2s',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ fontSize: '1.75rem' }}>{a === 'XLM' ? '⭐' : '💵'}</span>
                    <div>
                      <p style={{ margin: 0, fontWeight: 700, color: 'var(--text-primary)' }}>{a}</p>
                      <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {a === 'XLM' ? 'Native Stellar Lumens – fast & feeless' : 'USD Coin stablecoin on Stellar'}
                      </p>
                    </div>
                    <div style={{ marginLeft: 'auto' }}>
                      <div style={{
                        width: 20, height: 20, borderRadius: '50%',
                        border: `2px solid ${assets.includes(a) ? 'var(--purple)' : 'var(--border)'}`,
                        background: assets.includes(a) ? 'var(--purple)' : 'transparent',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'all 0.2s',
                      }}>
                        {assets.includes(a) && <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#fff' }} />}
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Preview URL */}
              <div
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '0.85rem 1rem',
                  fontSize: '0.82rem',
                  display: 'flex', gap: '0.5rem', alignItems: 'center',
                }}
              >
                <Globe size={14} color="var(--text-muted)" />
                <span style={{ color: 'var(--text-muted)' }}>Tip jar URL: </span>
                <span style={{ color: 'var(--purple-light)' }}>
                  {window.location.origin}/tip/<strong>{slugify(name) || 'your-name'}</strong>
                </span>
              </div>

              <div className="row" style={{ gap: '0.65rem' }}>
                <button className="btn btn-secondary" onClick={() => setStep(2)}>Back</button>
                <button
                  id="setup-finish-btn"
                  className="btn btn-primary"
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={finish}
                >
                  Launch Tip Jar 🚀
                </button>
              </div>
              {err && <p style={{ color: 'var(--rose)', fontSize: '0.85rem' }}>{err}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
