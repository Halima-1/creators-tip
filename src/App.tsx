// App.tsx – top-level router (no react-router; hash/state-based)
import React, { useState, useEffect } from 'react';
import { Setup }         from './pages/Setup';
import { CreatorTipJar } from './pages/CreatorTipJar';
import { Dashboard }     from './pages/Dashboard';
import { CreatorProfile, loadProfile } from './types/profile';

type View = 'setup' | 'tipjar' | 'dashboard';

const App: React.FC = () => {
  const [profile, setProfile] = useState<CreatorProfile | null>(null);
  const [view, setView]       = useState<View>('setup');
  const [ready, setReady]     = useState(false);

  useEffect(() => {
    const saved = loadProfile();
    if (saved) {
      setProfile(saved);
      setView('tipjar');
    }
    setReady(true);
  }, []);

  if (!ready) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--bg-base)',
      }}>
        <div className="spinner" style={{ width: 48, height: 48, borderWidth: 3 }} />
      </div>
    );
  }

  if (!profile || view === 'setup') {
    return (
      <Setup
        onComplete={p => {
          setProfile(p);
          setView('tipjar');
        }}
      />
    );
  }

  if (view === 'dashboard') {
    return (
      <Dashboard
        profile={profile}
        onViewTipJar={() => setView('tipjar')}
        onLogout={() => { setProfile(null); setView('setup'); }}
      />
    );
  }

  return (
    <CreatorTipJar
      profile={profile}
      isOwner
      onDashboard={() => setView('dashboard')}
    />
  );
};

export default App;
