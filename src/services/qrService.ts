// QR code service – wraps qrcode.react data + canvas download helper

export function buildStellarUri(
  address: string,
  amount?: string,
  memo?: string,
  asset?: 'XLM' | 'USDC',
): string {
  let uri = `stellar:${address}`;
  const params: string[] = [];
  if (amount)             params.push(`amount=${amount}`);
  if (asset && asset !== 'XLM') params.push(`asset_code=${asset}`);
  if (memo)               params.push(`memo=${encodeURIComponent(memo)}&memo_type=MEMO_TEXT`);
  if (params.length)      uri += '?' + params.join('&');
  return uri;
}

export function buildShareableLink(
  baseUrl: string,
  creatorSlug: string,
  amount?: string,
  asset?: string,
): string {
  let url = `${baseUrl}/tip/${creatorSlug}`;
  const params: string[] = [];
  if (amount) params.push(`amount=${amount}`);
  if (asset)  params.push(`asset=${asset}`);
  if (params.length) url += '?' + params.join('&');
  return url;
}

export async function downloadQRCode(
  fileName = 'tip-jar-qr.png',
): Promise<void> {
  const canvas = document.querySelector<HTMLCanvasElement>('#qr-canvas canvas');
  if (!canvas) {
    // Try SVG fallback
    const svg = document.querySelector<SVGElement>('#qr-canvas svg');
    if (!svg) return;
    const data = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([data], { type: 'image/svg+xml' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = fileName.replace('.png', '.svg');
    a.click();
    URL.revokeObjectURL(url);
    return;
  }
  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = fileName;
  a.click();
}
