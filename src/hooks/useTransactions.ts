// useTransactions – local transaction state + stats computation
import { useMemo } from 'react';
import { StellarPayment } from '../services/stellarService';

export interface DashboardStats {
  totalTips: number;
  totalAmountXLM: number;
  totalAmountUSD: number;
  averageTip: number;
  topDonors: Array<{ address: string; amount: number }>;
  hourlyCounts: Array<{ hour: string; count: number }>;
}

export function useTransactions(
  payments: StellarPayment[],
  xlmPrice: number,
): DashboardStats {
  return useMemo(() => {
    const xlmPayments = payments.filter(p => p.asset === 'XLM' || p.asset === 'native');
    const totalAmountXLM = xlmPayments.reduce((s, p) => s + parseFloat(p.amount), 0);
    const totalAmountUSD = totalAmountXLM * xlmPrice;
    const averageTip = payments.length ? totalAmountXLM / payments.length : 0;

    // Top donors
    const donorMap = new Map<string, number>();
    for (const p of payments) {
      donorMap.set(p.from, (donorMap.get(p.from) ?? 0) + parseFloat(p.amount));
    }
    const topDonors = Array.from(donorMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([address, amount]) => ({ address, amount }));

    // Hourly buckets for the last 24 h
    const now = Date.now();
    const hourlyCounts: Array<{ hour: string; count: number }> = [];
    for (let i = 23; i >= 0; i--) {
      const h = new Date(now - i * 3_600_000);
      const label = h.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const count = payments.filter(p => {
        const t = new Date(p.timestamp).getTime();
        return t >= h.getTime() - 1_800_000 && t < h.getTime() + 1_800_000;
      }).length;
      hourlyCounts.push({ hour: label, count });
    }

    return {
      totalTips: payments.length,
      totalAmountXLM,
      totalAmountUSD,
      averageTip,
      topDonors,
      hourlyCounts,
    };
  }, [payments, xlmPrice]);
}

// Export helpers
export function exportCSV(payments: StellarPayment[]): void {
  const header = ['ID', 'From', 'To', 'Amount', 'Asset', 'Memo', 'Timestamp', 'TxHash'];
  const rows = payments.map(p =>
    [p.id, p.from, p.to, p.amount, p.asset, p.memo ?? '', p.timestamp, p.txHash].map(v =>
      `"${String(v).replace(/"/g, '""')}"`,
    ).join(','),
  );
  const csv  = [header.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = 'tip-jar-transactions.csv';
  a.click();
  URL.revokeObjectURL(url);
}

export function exportJSON(payments: StellarPayment[]): void {
  const blob = new Blob([JSON.stringify(payments, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = 'tip-jar-transactions.json';
  a.click();
  URL.revokeObjectURL(url);
}

export function truncateAddress(addr: string, chars = 6): string {
  if (addr.length <= chars * 2 + 3) return addr;
  return `${addr.slice(0, chars)}…${addr.slice(-chars)}`;
}
