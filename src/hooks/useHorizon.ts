// useHorizon – polls Horizon API for incoming payments & XLM price
import { useState, useEffect, useRef, useCallback } from 'react';
import { fetchPayments, getXlmPrice, StellarPayment } from '../services/stellarService';

const POLL_INTERVAL = 5000; // 5 s
const MAX_BACKOFF   = 60000;

export function useHorizon(creatorAddress: string | null) {
  const [payments, setPayments] = useState<StellarPayment[]>([]);
  const [xlmPrice, setXlmPrice] = useState<number>(0.11);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState<string | null>(null);
  const [newTip, setNewTip]     = useState<StellarPayment | null>(null);

  const latestIdRef  = useRef<string | null>(null);
  const backoffRef   = useRef(POLL_INTERVAL);
  const timerRef     = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef   = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  // Fetch price once + refresh every minute
  useEffect(() => {
    getXlmPrice().then(p => { if (mountedRef.current) setXlmPrice(p); });
    const interval = setInterval(() => {
      getXlmPrice().then(p => { if (mountedRef.current) setXlmPrice(p); });
    }, 60_000);
    return () => clearInterval(interval);
  }, []);

  const poll = useCallback(async () => {
    if (!creatorAddress || !mountedRef.current) return;
    try {
      const fresh = await fetchPayments(creatorAddress);
      if (!mountedRef.current) return;

      if (fresh.length > 0) {
        const newest = fresh[0];
        if (latestIdRef.current && newest.id !== latestIdRef.current) {
          // New tip arrived!
          const incoming = fresh.filter(
            p => !payments.find(existing => existing.id === p.id),
          );
          if (incoming.length) setNewTip(incoming[0]);
        }
        latestIdRef.current = newest.id;
        setPayments(fresh);
      }
      setError(null);
      backoffRef.current = POLL_INTERVAL;
    } catch (err: any) {
      // Rate-limit / network error: exponential backoff
      backoffRef.current = Math.min(backoffRef.current * 2, MAX_BACKOFF);
      setError('Horizon polling error – retrying…');
    }

    if (mountedRef.current) {
      timerRef.current = setTimeout(poll, backoffRef.current);
    }
  }, [creatorAddress, payments]);

  useEffect(() => {
    if (!creatorAddress) return;
    setLoading(true);

    fetchPayments(creatorAddress).then(initial => {
      if (!mountedRef.current) return;
      setPayments(initial);
      if (initial.length) latestIdRef.current = initial[0].id;
      setLoading(false);
      setError(null);
    }).catch(() => {
      if (!mountedRef.current) return;
      setLoading(false);
      setError('Could not load transactions.');
    });

    timerRef.current = setTimeout(poll, POLL_INTERVAL);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [creatorAddress]);

  const clearNewTip = useCallback(() => setNewTip(null), []);

  return { payments, xlmPrice, loading, error, newTip, clearNewTip };
}
