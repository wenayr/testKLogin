import { useEffect, useState } from 'react';
import { Api } from './api';

export function useCounter() {
  const [counter, setCounter] = useState(0);
  const [history, setHistory] = useState<{ action: string; value: number; timestamp: number }[]>([]);
  const [rpcReady, setRpcReady] = useState(false);

  useEffect(() => {
    // Initialize RPC connection
    Api.setToken(null); // Connect without token

    const api = Api.facade.counterAPI;

    // Wait for RPC schema to load
    api?.readyStrict().then(async () => {
      setRpcReady(true);

      // Load initial data
      const currentCounter = await api.all.getCounter();
      const currentHistory = await api.all.getHistory();

      setCounter(currentCounter);
      setHistory(currentHistory);

      // Subscribe to real-time updates
      api.all.events.listenCounterUpdate.callback((data) => {
        console.log('Real-time update:', data);
        setCounter(data.counter);

        // Refresh history
        api.all.getHistory().then(setHistory);
      });
    });

    // Cleanup on unmount
    return () => {
      Api.facade.counterAPI?.all.events.listenCounterUpdate.removeCallback();
    };
  }, []);

  const increment = async (amount: number = 1) => {
    const api = Api.facade.counterAPI?.all;
    if (!api) return;
    await api.increment(amount);
  };

  const decrement = async (amount: number = 1) => {
    const api = Api.facade.counterAPI?.all;
    if (!api) return;
    await api.decrement(amount);
  };

  const reset = async () => {
    const api = Api.facade.counterAPI?.all;
    if (!api) return;
    await api.reset();
  };

  const countWithCallback = async (target: number, onProgress: (current: number) => void) => {
    const api = Api.facade.counterAPI?.all;
    if (!api) return;

    await api.countWithCallback(target, onProgress);
  };

  return {
    counter,
    history,
    rpcReady,
    increment,
    decrement,
    reset,
    countWithCallback,
  };
}
