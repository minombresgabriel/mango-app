
import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { MangoLogo } from './Auth';

interface HeaderProps {
  user: string;
  onLogout: () => void;
  currentMonth: string;
  onMonthChange: (month: string) => void;
}

const MonthNavigator: React.FC<{ currentMonth: string; onMonthChange: (month: string) => void; }> = ({ currentMonth, onMonthChange }) => {
    const { t } = useLanguage();
    
    const handleMonthChange = (direction: number) => {
        const date = new Date(currentMonth + '-02T12:00:00Z');
        date.setUTCMonth(date.getUTCMonth() + direction);
        onMonthChange(date.toISOString().slice(0, 7));
    };

    const formattedMonth = new Date(currentMonth + '-02T12:00:00Z').toLocaleDateString('es-VE', {
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC'
    });

    return (
        <div className="flex items-center space-x-1 bg-mango-light p-1 rounded-2xl border border-mango-divider">
            <button 
                onClick={() => handleMonthChange(-1)} 
                className="w-8 h-8 flex items-center justify-center text-mango-slate hover:bg-white hover:text-mango-vibrant hover:shadow-sm rounded-xl transition-all" 
                aria-label={t('header_previous_month')}
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7" /></svg>
            </button>
            <span className="text-[10px] font-black text-mango-dark w-24 text-center uppercase tracking-[0.1em]" aria-live="polite">{formattedMonth}</span>
            <button 
                onClick={() => handleMonthChange(1)} 
                className="w-8 h-8 flex items-center justify-center text-mango-slate hover:bg-white hover:text-mango-vibrant hover:shadow-sm rounded-xl transition-all" 
                aria-label={t('header_next_month')}
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7" /></svg>
            </button>
        </div>
    );
}

const Header: React.FC<HeaderProps> = ({ user, onLogout, currentMonth, onMonthChange }) => {
  const { t } = useLanguage();
  const userDisplay = user === 'Guest' ? t('guest') : user;

  return (
    <header className="bg-white sticky top-0 z-40 border-b border-mango-divider flex-shrink-0">
      <div className="container mx-auto px-5">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center space-x-3">
            <MangoLogo className="h-10 w-10" />
            <div className="flex flex-col">
                <span className="text-[10px] font-black text-mango-vibrant uppercase tracking-[0.2em] mb-0.5">Mango</span>
                <h1 className="text-sm font-bold text-mango-dark leading-tight">
                    {t('header_greeting', { name: userDisplay })}
                </h1>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <MonthNavigator currentMonth={currentMonth} onMonthChange={onMonthChange} />
             <button
              onClick={onLogout}
              className="p-2 text-mango-slate hover:text-red-500 hover:bg-red-50 rounded-xl transition-all duration-300"
              aria-label={t('header_logout')}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
