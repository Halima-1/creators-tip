// ─── Horizon / Stellar service ───────────────────────────────────────────────
// Wraps Stellar SDK calls; falls back to mock data when network is unavailable.

import * as StellarSdk from '@stellar/stellar-sdk';

export const NETWORKS = {
  testnet: {
    horizonUrl: 'https://horizon-testnet.stellar.org',
    passphrase: StellarSdk.Networks.TESTNET,
  },
  mainnet: {
    horizonUrl: 'https://horizon.stellar.org',
    passphrase: StellarSdk.Networks.PUBLIC,
  },
} as const;

export type Network = keyof typeof NETWORKS;

let currentNetwork: Network = 'testnet';
let server: StellarSdk.Horizon.Server = new StellarSdk.Horizon.Server(NETWORKS.testnet.horizonUrl);

export function setNetwork(net: Network) {
  currentNetwork = net;
  server = new StellarSdk.Horizon.Server(NETWORKS[net].horizonUrl);
}
export function getNetwork(): Network { return currentNetwork; }
export function getServer(): StellarSdk.Horizon.Server { return server; }
export function getPassphrase(): string { return NETWORKS[currentNetwork].passphrase; }

// ── Validate Stellar address ─────────────────────────────────────────────────
export function isValidAddress(address: string): boolean {
  try {
    StellarSdk.Keypair.fromPublicKey(address);
    return true;
  } catch {
    return false;
  }
}

// ── Account info ─────────────────────────────────────────────────────────────
export async function getAccount(address: string) {
  return server.loadAccount(address);
}

// ── XLM price (CoinGecko) ────────────────────────────────────────────────────
let xlmPriceCache: { price: number; ts: number } | null = null;

export async function getXlmPrice(): Promise<number> {
  if (xlmPriceCache && Date.now() - xlmPriceCache.ts < 60_000) {
    return xlmPriceCache.price;
  }
  try {
    const res = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=stellar&vs_currencies=usd',
    );
    const data = await res.json();
    const price = data?.stellar?.usd ?? 0.11;
    xlmPriceCache = { price, ts: Date.now() };
    return price;
  } catch {
    return xlmPriceCache?.price ?? 0.11;
  }
}

// ── Build XLM payment transaction ────────────────────────────────────────────
export async function buildXlmPayment(
  fromAddress: string,
  toAddress: string,
  amount: string,
  memo?: string,
) {
  const sourceAccount = await server.loadAccount(fromAddress);
  const builder = new StellarSdk.TransactionBuilder(sourceAccount, {
    fee: StellarSdk.BASE_FEE,
    networkPassphrase: getPassphrase(),
  })
    .addOperation(
      StellarSdk.Operation.payment({
        destination: toAddress,
        asset: StellarSdk.Asset.native(),
        amount,
      }),
    )
    .setTimeout(180);

  if (memo) builder.addMemo(StellarSdk.Memo.text(memo.slice(0, 28)));

  return builder.build();
}

// ── Build USDC payment transaction ───────────────────────────────────────────
// USDC on Stellar (Circle issuer)
const USDC_MAINNET = new StellarSdk.Asset(
  'USDC',
  'GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN',
);
const USDC_TESTNET = new StellarSdk.Asset(
  'USDC',
  'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5',
);

export function getUsdcAsset(): StellarSdk.Asset {
  return currentNetwork === 'mainnet' ? USDC_MAINNET : USDC_TESTNET;
}

export async function buildUsdcPayment(
  fromAddress: string,
  toAddress: string,
  amount: string,
  memo?: string,
) {
  const sourceAccount = await server.loadAccount(fromAddress);
  const usdc = getUsdcAsset();
  const ops: StellarSdk.xdr.Operation[] = [];

  // Check if receiver has USDC trust line; if not, receiver must set it up.
  // For sender: we assume they already have it. Check if they do.
  const destAccount = await server.loadAccount(toAddress);
  const hasTrustline = destAccount.balances.some(
    (b: any) => b.asset_code === 'USDC',
  );
  if (!hasTrustline) {
    throw new Error(
      'Recipient does not have a USDC trust line. Please ask them to add USDC to their wallet first.',
    );
  }

  ops.push(
    StellarSdk.Operation.payment({
      destination: toAddress,
      asset: usdc,
      amount,
    }),
  );

  const builder = new StellarSdk.TransactionBuilder(sourceAccount, {
    fee: StellarSdk.BASE_FEE,
    networkPassphrase: getPassphrase(),
  });

  ops.forEach(op => builder.addOperation(op));
  builder.setTimeout(180);
  if (memo) builder.addMemo(StellarSdk.Memo.text(memo.slice(0, 28)));

  return builder.build();
}

// ── Fetch payments for an account ────────────────────────────────────────────
export interface StellarPayment {
  id: string;
  from: string;
  to: string;
  amount: string;
  asset: 'XLM' | 'USDC' | string;
  memo?: string;
  timestamp: string;
  txHash: string;
}

export async function fetchPayments(
  address: string,
  cursor?: string,
): Promise<StellarPayment[]> {
  try {
    let req = server
      .payments()
      .forAccount(address)
      .limit(20)
      .order('desc');

    if (cursor) req = req.cursor(cursor);

    const records = await req.call();
    const payments: StellarPayment[] = [];

    for (const rec of records.records) {
      if (rec.type !== 'payment') continue;
      const p = rec as any;
      if (p.to !== address) continue;

      let memo: string | undefined;
      try {
        const tx = await p.transaction();
        if (tx.memo_type === 'text' && tx.memo) memo = tx.memo;
      } catch { /* ignore */ }

      let asset: string = 'XLM';
      if (p.asset_type === 'credit_alphanum4' || p.asset_type === 'credit_alphanum12') {
        asset = p.asset_code;
      }

      payments.push({
        id: p.id,
        from: p.from,
        to: p.to,
        amount: p.amount,
        asset,
        memo,
        timestamp: p.created_at,
        txHash: p.transaction_hash,
      });
    }

    return payments;
  } catch (err) {
    console.warn('Horizon fetch failed:', err);
    return [];
  }
}
