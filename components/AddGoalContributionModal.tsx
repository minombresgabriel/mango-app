
import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface AddGoalContributionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (amount: number) => void;
  goalName: string;
}

const AddGoalContributionModal: React.FC<AddGoalContributionModalProps> = ({ isOpen, onClose, onAdd, goalName }) => {
  const [amount, setAmount] = useState('');
  const { t } = useLanguage();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!isNaN(numAmount) && numAmount > 0) {
      onAdd(numAmount);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-mango-dark/60 backdrop-blur-sm flex justify-center items-end sm:items-center z-[60] p-0 sm:p-4" onClick={onClose}>
      <div className="bg-white rounded-t-3xl sm:rounded-3xl p-6 w-full max-w-md shadow-2xl animate-fade-in border-t sm:border border-mango-divider" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-2">
            <h2 className="text-2xl font-bold text-mango-dark">{t('add_contribution_title')}</h2>
            <button onClick={onClose} className="p-2 text-mango-slate hover:text-mango-dark transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
        </div>
        <p className="text-sm font-bold text-mango-slate mb-6 ml-1">{t('add_contribution_for_goal')} <span className="text-mango-vibrant">{goalName}</span></p>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="contribution-amount" className="block text-xs font-black text-mango-slate uppercase tracking-widest mb-2 ml-1">{t('amount')}</label>
            <input
              type="number"
              id="contribution-amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="mt-1 block w-full px-5 py-4 bg-mango-light border border-mango-divider text-mango-dark rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-mango-vibrant font-black text-xl transition-all"
              placeholder="0.00"
              required
              autoFocus
            />
          </div>
          <div className="flex justify-end space-x-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-4 bg-white border-2 border-mango-divider text-mango-slate font-black rounded-2xl hover:bg-mango-light transition-all uppercase tracking-widest text-xs">{t('cancel')}</button>
            <button type="submit" className="flex-[2] px-4 py-4 bg-mango-vibrant text-white font-black rounded-2xl hover:bg-mango-orange shadow-lg shadow-mango-vibrant/20 transition-all uppercase tracking-widest text-sm">{t('add_contribution')}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddGoalContributionModal;
