
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { ThemeColor } from '../types';

interface ThemeContextType {
  theme: ThemeColor;
  setTheme: (theme: ThemeColor) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const themes: Record<ThemeColor, Record<string, string>> = {
  emerald: {
    '--color-primary': '#FFBF00', // Mango Vibrant
    '--color-primary-hover': '#FF8C00',
    '--color-accent': '#2E8B57', // Mango Leaf Green
    '--color-accent-hover': '#267348',
    '--color-special': '#FF8C00', // Mango Deep Orange
    '--color-special-hover': '#E67E00',
  },
  blue: {
    '--color-primary': '#3b82f6',
    '--color-primary-hover': '#2563eb',
    '--color-accent': '#FFBF00',
    '--color-accent-hover': '#FF8C00',
    '--color-special': '#2E8B57',
    '--color-special-hover': '#267348',
  },
  indigo: {
    '--color-primary': '#6366f1',
    '--color-primary-hover': '#4f46e5',
    '--color-accent': '#FFBF00',
    '--color-accent-hover': '#FF8C00',
    '--color-special': '#2E8B57',
    '--color-special-hover': '#267348',
  },
  rose: {
    '--color-primary': '#f43f5e',
    '--color-primary-hover': '#e11d48',
    '--color-accent': '#FFBF00',
    '--color-accent-hover': '#FF8C00',
    '--color-special': '#2E8B57',
    '--color-special-hover': '#267348',
  },
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useLocalStorage<ThemeColor>('theme', 'emerald');

  useEffect(() => {
    const root = document.documentElement;
    const themeColors = themes[theme] || themes.emerald;
    for (const [key, value] of Object.entries(themeColors)) {
      root.style.setProperty(key, value);
    }
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
