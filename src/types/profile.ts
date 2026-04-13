// Creator Profile type shared across the app
export interface CreatorProfile {
  id: string;
  walletAddress: string;
  displayName: string;
  displayPhoto?: string;
  bio?: string;
  acceptedAssets: ('XLM' | 'USDC')[];
  tipMessage?: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = 'creator_tip_jar_profile';

export function loadProfile(): CreatorProfile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CreatorProfile) : null;
  } catch { return null; }
}

export function saveProfile(p: CreatorProfile): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
}

export function clearProfile(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function slugify(name: string): string {
  return name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '').slice(0, 30) || 'creator';
}
