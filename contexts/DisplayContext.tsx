
import React, { createContext, useContext, ReactNode, useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { CurrencyPosition } from '../types';

interface DisplayContextType {
  showDecimals: boolean;
  setShowDecimals: (show: boolean) => void;
  currencySymbol: string;
  setCurrencySymbol: (symbol: string) => void;
  currencyPosition: CurrencyPosition;
  setCurrencyPosition: (pos: CurrencyPosition) => void;
  formatAmount: (amount: number) => string;
}

const DisplayContext = createContext<DisplayContextType | undefined>(undefined);

export const DisplayProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [showDecimals, setShowDecimals] = useLocalStorage<boolean>('show-decimals', false);
  const [currencySymbol, setCurrencySymbol] = useLocalStorage<string>('currency-symbol', '$');
  const [currencyPosition, setCurrencyPosition] = useLocalStorage<CurrencyPosition>('currency-position', 'prefix');

  const formatAmount = useCallback((amount: number) => {
    const fractionDigits = showDecimals ? 2 : 0;
    const numPart = amount.toLocaleString('en-US', {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    });
    
    if (currencyPosition === 'prefix') {
      return `${currencySymbol}${numPart}`;
    } else {
      return `${numPart}${currencySymbol}`;
    }
  }, [showDecimals, currencySymbol, currencyPosition]);

  return (
    <DisplayContext.Provider value={{ 
        showDecimals, 
        setShowDecimals, 
        currencySymbol, 
        setCurrencySymbol, 
        currencyPosition, 
        setCurrencyPosition, 
        formatAmount 
    }}>
      {children}
    </DisplayContext.Provider>
  );
};

export const useDisplay = () => {
  const context = useContext(DisplayContext);
  if (context === undefined) {
    throw new Error('useDisplay must be used within a DisplayProvider');
  }
  return context;
};
