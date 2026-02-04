
import React, { useState, useMemo } from 'react';
import { IncomeSource, Category, UserProfile, Household } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { useDisplay } from '../contexts/DisplayContext';

interface IncomeManagerProps {
  incomeSources: IncomeSource[];
  categories: Category[];
  onAddSource: (name: string, amount: number) => void;
  onDeleteSource: (id: string) => void;
  household: Household;
  currentUser: UserProfile;
}

const IncomeManager: React.FC<IncomeManagerProps> = ({ incomeSources, categories, onAddSource, onDeleteSource, household, currentUser }) => {
  const [sourceName, setSourceName] = useState('');
  const [sourceAmount, setSourceAmount] = useState('');
  const { t } = useLanguage();
  const { formatAmount } = useDisplay();

  const totalIncome = useMemo(() => {
    return incomeSources.reduce((sum, source) => sum + source.amount, 0);
  }, [incomeSources]);
  
  const getOwnerName = (ownerId: string) => {
      return household.members.find(m => m.id === ownerId)?.name || 'Unknown';
  }

  const handleAddSource = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(sourceAmount);
    if (sourceName.trim() && !isNaN(amount) && amount > 0) {
      onAddSource(sourceName.trim(), amount);
      setSourceName('');
      setSourceAmount('');
    }
  };

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-mango-divider animate-fade-in">
      <div className="flex justify-between items-baseline mb-6">
        <h2 className="text-xl font-bold text-mango-dark">{t('income_sources')}</h2>
        <div className="text-right">
            <p className="text-[10px] font-black text-mango-slate uppercase tracking-wider">{t('total_income')}</p>
            <p className="text-2xl font-black text-mango-leaf">{formatAmount(totalIncome)}</p>
        </div>
      </div>

      <div className="space-y-3 mb-6">
        {incomeSources.map(source => {
            const isOwner = source.ownerId === currentUser.id;
            return (
              <div key={source.id} className="bg-mango-light p-4 rounded-2xl border border-mango-divider">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-mango-dark">{source.name}</span>
                    {household.members.length > 1 && <span className="text-xs text-mango-slate ml-2 font-medium">({getOwnerName(source.ownerId)})</span>}
                  </div>
                  {isOwner && (
                    <button onClick={() => onDeleteSource(source.id)} className="text-red-400 hover:text-red-600 p-2 rounded-xl hover:bg-red-50 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  )}
                </div>
                <div className="mt-2 text-center">
                    <p className="text-xl font-black text-mango-leaf">{formatAmount(source.amount)}</p>
                </div>
              </div>
            )
        })}
        {incomeSources.length === 0 && <p className="text-sm text-mango-slate font-medium text-center py-6 bg-mango-light rounded-2xl border border-dashed border-mango-divider">{t('no_income_sources')}</p>}
      </div>
      
      <form onSubmit={handleAddSource} className="space-y-4">
        <h3 className="text-[10px] font-black text-mango-slate uppercase tracking-[0.2em] border-t border-mango-divider pt-6 mb-2">{t('add_new_source')}</h3>
        <div className="flex flex-col sm:flex-row items-center gap-3">
            <input
                type="text"
                value={sourceName}
                onChange={(e) => setSourceName(e.target.value)}
                placeholder={t('source_name_placeholder')}
                className="w-full px-4 py-3 text-mango-dark bg-mango-light border border-mango-divider rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-mango-vibrant font-medium"
                required
            />
            <input
                type="number"
                value={sourceAmount}
                onChange={(e) => setSourceAmount(e.target.value)}
                placeholder="0.00"
                className="w-full sm:w-32 px-4 py-3 text-mango-dark bg-mango-light border border-mango-divider rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-mango-vibrant font-black"
                required
            />
        </div>
        <button
          type="submit"
          className="w-full px-4 py-4 bg-mango-leaf text-white font-bold rounded-2xl hover:bg-mango-leaf/90 transition-all shadow-lg shadow-mango-leaf/10 active:scale-[0.98] text-lg"
        >
          {t('add_income')}
        </button>
      </form>
    </div>
  );
};

export default IncomeManager;
