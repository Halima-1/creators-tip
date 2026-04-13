// Freighter wallet hook
import { useState, useEffect, useCallback } from 'react';
import {
  isConnected,
  getAddress,
  signTransaction,
  getNetworkDetails,
  requestAccess,
} from '@stellar/freighter-api';

export interface FreighterState {
  connected: boolean;
  publicKey: string | null;
  network: string | null;
  loading: boolean;
  error: string | null;
}

export function useFreighter() {
  const [state, setState] = useState<FreighterState>({
    connected: false,
    publicKey: null,
    network: null,
    loading: true,
    error: null,
  });

  const checkConnection = useCallback(async () => {
    setState(s => ({ ...s, loading: true, error: null }));
    try {
      const connResult = await isConnected();
      if (!connResult.isConnected) {
        setState({ connected: false, publicKey: null, network: null, loading: false, error: null });
        return;
      }
      const [addrRes, netRes] = await Promise.all([
        getAddress(),
        getNetworkDetails(),
      ]);
      setState({
        connected: true,
        publicKey: addrRes.address || null,
        network: netRes.network ?? 'TESTNET',
        loading: false,
        error: null,
      });
    } catch (err: any) {
      setState(s => ({
        ...s,
        connected: false,
        loading: false,
        error: err?.message ?? 'Freighter not available',
      }));
    }
  }, []);

  useEffect(() => {
    checkConnection();
  }, [checkConnection]);

  const connect = useCallback(async (): Promise<boolean> => {
    setState(s => ({ ...s, loading: true, error: null }));
    try {
      const accessRes = await requestAccess();
      if (accessRes.error || !accessRes.address) {
        throw new Error(accessRes.error?.message || 'Access denied');
      }
      const netRes = await getNetworkDetails();
      setState({
        connected: true,
        publicKey: accessRes.address,
        network: netRes.network ?? 'TESTNET',
        loading: false,
        error: null,
      });
      return true;
    } catch (err: any) {
      setState(s => ({
        ...s,
        loading: false,
        error: err?.message ?? 'Could not connect to Freighter.',
      }));
      return false;
    }
  }, []);

  const disconnect = useCallback(() => {
    setState({ connected: false, publicKey: null, network: null, loading: false, error: null });
  }, []);

  const sign = useCallback(
    async (xdrTx: string, networkPassphrase: string): Promise<string | null> => {
      try {
        const result = await signTransaction(xdrTx, { networkPassphrase });
        if (result.error) throw new Error(result.error.message);
        return result.signedTxXdr || null;
      } catch (err: any) {
        throw new Error(err?.message ?? 'Transaction signing failed');
      }
    },
    [],
  );

  return { ...state, connect, disconnect, sign, refresh: checkConnection };
}
