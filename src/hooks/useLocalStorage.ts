import { useState, useEffect } from 'react';

/**
 * Custom hook that syncs React state with browser localStorage.
 * Safely falls back to initialValue if localStorage is unavailable or malformed.
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }
    try {
      const item = window.localStorage.getItem(key);
      return item !== null ? (JSON.parse(item) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // Ignore quota or storage restriction errors gracefully
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue] as const;
}
