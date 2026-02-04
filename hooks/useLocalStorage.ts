
import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';

// Added React import to satisfy namespaced types like React.Dispatch
export function useLocalStorage<T>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const { household } = useAuth(); // Use household from auth context
  
  const [stableInitialValue] = useState(initialValue);

  const getStorageKey = useCallback(() => {
    // Key is now based on household ID to share data among members
    if (!household) return null;
    return `${household.id}-${key}`;
  }, [household, key]);

  const readValue = useCallback(() => {
    const storageKey = getStorageKey();
    if (!storageKey) {
      return stableInitialValue;
    }
    try {
      const item = window.localStorage.getItem(storageKey);
      return item ? JSON.parse(item) : stableInitialValue;
    } catch (error) {
      console.error(`Error reading localStorage key “${storageKey}”:`, error);
      return stableInitialValue;
    }
  }, [getStorageKey, stableInitialValue]);

  const [storedValue, setStoredValue] = useState<T>(readValue);

  // This effect will re-sync the state with localStorage when the household changes.
  useEffect(() => {
    setStoredValue(readValue());
  }, [household, readValue]); // Re-read when household changes (e.g., login, join household)

  // This effect persists the state change to localStorage.
  useEffect(() => {
    const storageKey = getStorageKey();
    if (storageKey) {
        try {
          // A check to prevent overwriting household data with initial values on logout/re-login
          if (storedValue !== initialValue || !window.localStorage.getItem(storageKey)) {
             window.localStorage.setItem(storageKey, JSON.stringify(storedValue));
          }
        } catch (error) {
          console.error(`Error setting localStorage key “${storageKey}”:`, error);
        }
    }
  }, [storedValue, getStorageKey, initialValue]);


  return [storedValue, setStoredValue];
}
