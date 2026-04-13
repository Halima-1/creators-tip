// PaymentModal – transaction confirmation flow
import React, { useState } from 'react';
import { X, Zap, CheckCircle, XCircle, ExternalLink, AlertCircle } from 'lucide-react';
import { useFreighter } from '../hooks/useFreighter';
import {
  buildXlmPayment,
  buildUsdcPayment,
  getServer,
  getPassphrase,
} from '../services/stellarService';
import { TipAsset } from './TipButtons';

interface PaymentModalProps {
  open: boolean;
  onClose: () => void;
  creatorAddress: string;
  amount: string;
  asset: TipAsset;
  onSuccess: (txHash: string) => void;
}

type Phase = 'confirm' | 'signing' | 'submitting' | 'success' | 'error';

export const PaymentModal: React.FC<PaymentModalProps> = ({
  open, onClose, creatorAddress, amount, asset, onSuccess,
}) => {
  const { connected, publicKey, sign, connect } = useFreighter();
  const [phase, setPhase]     = useState<Phase>('confirm');
  const [txHash, setTxHash]   = useState('');
  const [errMsg, setErrMsg]   = useState('');
  const [memo, setMemo]       = useState('');
  const [donorName, setDonorName] = useState('');

  const reset = () => { setPhase('confirm'); setTxHash(''); setErrMsg(''); };
  const handleClose = () => { reset(); onClose(); };

  const submit = async () => {
    if (!publicKey) { await connect(); return; }

    setPhase('signing');
    try {
      const fullMemo = donorName
        ? `${donorName}: ${memo}`.slice(0, 28)
        : memo.slice(0, 28);

      const tx = asset === 'XLM'
        ? await buildXlmPayment(publicKey, creatorAddress, amount, fullMemo || undefined)
        : await buildUsdcPayment(publicKey, creatorAddress, amount, fullMemo || undefined);

      const xdr = tx.toXDR();
      const signed = await sign(xdr, getPassphrase());
      if (!signed) throw new Error('User rejected the transaction.');

      setPhase('submitting');

      const { TransactionBuilder } = await import('@stellar/stellar-sdk');
      const signedTx = TransactionBuilder.fromXDR(signed, getPassphrase());
      const result   = await getServer().submitTransaction(signedTx);
      const hash     = (result as any).hash ?? '';

      setTxHash(hash);
      setPhase('success');
      onSuccess(hash);
    } catch (err: any) {
      setErrMsg(err?.message ?? 'Transaction failed. Please try again.');
      setPhase('error');
    }
  };

  if (!open) return null;

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '1rem',
      }}
      onClick={e => { if (e.target === e.currentTarget) handleClose(); }}
    >
      <div
        className="card bounce-in"
        style={{ width: '100%', maxWidth: 460, position: 'relative' }}
        role="dialog"
        aria-modal="true"
        aria-label="Payment confirmation"
      >
        {/* Close */}
        {phase !== 'signing' && phase !== 'submitting' && (
          <button
            id="payment-modal-close"
            className="btn btn-icon btn-secondary btn-sm"
            onClick={handleClose}
            style={{ position: 'absolute', top: '1rem', right: '1rem' }}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        )}

        {/* ── Confirm ── */}
        {phase === 'confirm' && (
          <div className="col" style={{ gap: '1.25rem' }}>
            <div>
              <h3 style={{ marginBottom: '0.25rem' }}>Confirm Tip</h3>
              <p style={{ fontSize: '0.88rem' }}>Review your payment before signing with Freighter.</p>
            </div>

            {/* Summary */}
            <div
              style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                padding: '1rem 1.25rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
              }}
            >
              <div className="row-sb">
                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Amount</span>
                <span style={{ fontWeight: 700, fontSize: '1.2rem' }} className="grad-text">
                  {amount} {asset}
                </span>
              </div>
              <div className="row-sb">
                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>To</span>
                <span style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
                  {creatorAddress.slice(0, 8)}…{creatorAddress.slice(-6)}
                </span>
              </div>
            </div>

            {/* Donor info */}
            <div className="col" style={{ gap: '0.6rem' }}>
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label className="input-label" htmlFor="donor-name">Your name (optional)</label>
                <input
                  id="donor-name"
                  className="input"
                  placeholder="Anonymous"
                  value={donorName}
                  onChange={e => setDonorName(e.target.value)}
                  maxLength={20}
                />
              </div>
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label className="input-label" htmlFor="donor-memo">Message (optional)</label>
                <input
                  id="donor-memo"
                  className="input"
                  placeholder="Keep up the great work!"
                  value={memo}
                  onChange={e => setMemo(e.target.value)}
                  maxLength={28}
                />
              </div>
            </div>

            {!connected && (
              <div className="row" style={{ color: 'var(--amber)', fontSize: '0.85rem', gap: '0.4rem' }}>
                <AlertCircle size={15} /> You'll be prompted to connect Freighter first.
              </div>
            )}

            <button
              id="payment-confirm-btn"
              className="btn btn-primary btn-lg"
              onClick={submit}
              style={{ justifyContent: 'center' }}
            >
              <Zap size={18} /> Send {amount} {asset}
            </button>
          </div>
        )}

        {/* ── Signing / Submitting ── */}
        {(phase === 'signing' || phase === 'submitting') && (
          <div className="col" style={{ alignItems: 'center', gap: '1.25rem', padding: '1rem 0' }}>
            <div className="spinner" style={{ width: 48, height: 48, borderWidth: 3 }} />
            <div className="col" style={{ alignItems: 'center', gap: '0.3rem' }}>
              <h3>{phase === 'signing' ? 'Awaiting Signature…' : 'Submitting…'}</h3>
              <p style={{ fontSize: '0.85rem', textAlign: 'center' }}>
                {phase === 'signing'
                  ? 'Please confirm the transaction in your Freighter wallet.'
                  : 'Broadcasting to the Stellar network…'}
              </p>
            </div>
          </div>
        )}

        {/* ── Success ── */}
        {phase === 'success' && (
          <div className="col" style={{ alignItems: 'center', gap: '1.25rem', padding: '1rem 0' }}>
            <CheckCircle size={56} color="var(--emerald)" style={{ animation: 'bounceIn 0.5s ease' }} />
            <div className="col" style={{ alignItems: 'center', gap: '0.3rem' }}>
              <h3>Tip Sent! 🎉</h3>
              <p style={{ fontSize: '0.88rem', textAlign: 'center' }}>
                Your {amount} {asset} tip was sent successfully.
              </p>
            </div>
            {txHash && (
              <a
                href={`https://stellar.expert/explorer/testnet/tx/${txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
              >
                <ExternalLink size={14} /> View on Explorer
              </a>
            )}
            <button className="btn btn-primary" onClick={handleClose}>Done</button>
          </div>
        )}

        {/* ── Error ── */}
        {phase === 'error' && (
          <div className="col" style={{ alignItems: 'center', gap: '1.25rem', padding: '1rem 0' }}>
            <XCircle size={48} color="var(--rose)" />
            <div className="col" style={{ alignItems: 'center', gap: '0.3rem' }}>
              <h3>Transaction Failed</h3>
              <p style={{ fontSize: '0.85rem', textAlign: 'center', color: 'var(--rose)' }}>{errMsg}</p>
            </div>
            <div className="row">
              <button className="btn btn-secondary" onClick={reset}>Try Again</button>
              <button className="btn btn-outline" onClick={handleClose}>Cancel</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
