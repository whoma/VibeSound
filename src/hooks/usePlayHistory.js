import { useState, useCallback } from 'react';

const MAX_HISTORY = 20;

export function usePlayHistory() {
  const [history, setHistory] = useState([]);

  const addRecord = useCallback((name) => {
    const time = new Date().toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setHistory((prev) => [{ name, time }, ...prev].slice(0, MAX_HISTORY));
  }, []);

  return { history, addRecord };
}
