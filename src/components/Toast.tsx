// Toast notification component
import React, { useEffect } from 'react';
import { CheckCircle, XCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

interface ToastProps {
  message: string;
  type?: ToastType;
  onClose: () => void;
  duration?: number;
}

const icons = {
  success: <CheckCircle size={20} color="var(--emerald)" />,
  error:   <XCircle    size={20} color="var(--rose)" />,
  info:    <Info       size={20} color="var(--cyan)" />,
};

export const Toast: React.FC<ToastProps> = ({
  message,
  type = 'info',
  onClose,
  duration = 4500,
}) => {
  useEffect(() => {
    const t = setTimeout(onClose, duration);
    return () => clearTimeout(t);
  }, [onClose, duration]);

  return (
    <div className={`toast toast-${type}`} role="alert">
      {icons[type]}
      <div style={{ flex: 1 }}>
        <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-primary)' }}>{message}</p>
      </div>
      <button
        onClick={onClose}
        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0 0 0 0.5rem', color: 'var(--text-muted)' }}
        aria-label="Close notification"
      >
        <X size={16} />
      </button>
    </div>
  );
};

// Toast manager hook
import { useState, useCallback } from 'react';

interface ToastItem { id: number; message: string; type: ToastType; }

let _nextId = 0;

export function useToast() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const show = useCallback((message: string, type: ToastType = 'info') => {
    const id = ++_nextId;
    setToasts(t => [...t, { id, message, type }]);
  }, []);

  const remove = useCallback((id: number) => {
    setToasts(t => t.filter(x => x.id !== id));
  }, []);

  const ToastContainer: React.FC = () => (
    <div style={{ position: 'fixed', bottom: '1.5rem', right: '1.5rem', zIndex: 9999, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      {toasts.map(t => (
        <Toast key={t.id} message={t.message} type={t.type} onClose={() => remove(t.id)} />
      ))}
    </div>
  );

  return { show, ToastContainer };
}
