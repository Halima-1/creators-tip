// QRCodeDisplay – renders styled QR + download/share actions
import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Download, Copy, Share2, Check } from 'lucide-react';
import { buildStellarUri, buildShareableLink, downloadQRCode } from '../services/qrService';

interface QRCodeDisplayProps {
  creatorAddress: string;
  creatorSlug?: string;
  amount?: string;
  asset?: 'XLM' | 'USDC';
  memo?: string;
  size?: number;
  onCopy?: () => void;
}

export const QRCodeDisplay: React.FC<QRCodeDisplayProps> = ({
  creatorAddress,
  creatorSlug,
  amount,
  asset = 'XLM',
  memo,
  size = 220,
  onCopy,
}) => {
  const [copied, setCopied] = useState(false);

  const stellarUri  = buildStellarUri(creatorAddress, amount, memo, asset);
  const shareLink   = creatorSlug
    ? buildShareableLink(window.location.origin, creatorSlug, amount, asset)
    : stellarUri;

  const copyLink = async () => {
    await navigator.clipboard.writeText(shareLink);
    setCopied(true);
    onCopy?.();
    setTimeout(() => setCopied(false), 2000);
  };

  const share = async () => {
    if (navigator.share) {
      await navigator.share({ url: shareLink, title: 'Support me via Stellar!' });
    } else {
      copyLink();
    }
  };

  return (
    <div className="col" style={{ alignItems: 'center', gap: '1.25rem' }}>
      {/* QR wrapper */}
      <div
        id="qr-canvas"
        style={{
          background: '#fff',
          borderRadius: 'var(--radius-lg)',
          padding: '1rem',
          boxShadow: 'var(--shadow-glow)',
          animation: 'pulse-glow 3s ease-in-out infinite',
          display: 'inline-flex',
        }}
      >
        <QRCodeSVG
          value={stellarUri}
          size={size}
          bgColor="#ffffff"
          fgColor="#0d1120"
          level="M"
          includeMargin={false}
        />
      </div>

      {/* Amount label */}
      {amount && (
        <div className="badge badge-purple" style={{ fontSize: '0.9rem' }}>
          {amount} {asset}
        </div>
      )}

      {/* URI preview */}
      <div
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-sm)',
          padding: '0.5rem 0.85rem',
          fontSize: '0.75rem',
          fontFamily: 'monospace',
          color: 'var(--text-muted)',
          wordBreak: 'break-all',
          maxWidth: size + 32,
          textAlign: 'center',
        }}
      >
        {stellarUri.slice(0, 60)}{stellarUri.length > 60 ? '…' : ''}
      </div>

      {/* Actions */}
      <div className="row" style={{ gap: '0.6rem' }}>
        <button
          id="qr-download-btn"
          className="btn btn-secondary btn-sm"
          onClick={() => downloadQRCode('tip-jar-qr.svg')}
          title="Download QR Code"
        >
          <Download size={14} /> Download
        </button>
        <button
          id="qr-copy-btn"
          className="btn btn-secondary btn-sm"
          onClick={copyLink}
          title="Copy link"
        >
          {copied ? <Check size={14} color="var(--emerald)" /> : <Copy size={14} />}
          {copied ? 'Copied!' : 'Copy Link'}
        </button>
        <button
          id="qr-share-btn"
          className="btn btn-secondary btn-sm"
          onClick={share}
          title="Share"
        >
          <Share2 size={14} /> Share
        </button>
      </div>
    </div>
  );
};
