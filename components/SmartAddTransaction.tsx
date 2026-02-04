
import React, { useState, useEffect } from 'react';
import { ParsedTransaction, IncomeSource } from '../types';
import { geminiService } from '../services/geminiService';
import { useLanguage } from '../contexts/LanguageContext';
import { useDisplay } from '../contexts/DisplayContext';

interface SmartAddTransactionProps {
  onTransactionParsed: (transaction: ParsedTransaction, incomeSourceId: string) => boolean;
  categoryNames: string[];
  incomeSources: IncomeSource[];
}

const SmartAddTransaction: React.FC<SmartAddTransactionProps> = ({ onTransactionParsed, categoryNames, incomeSources }) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [selectedIncomeSourceId, setSelectedIncomeSourceId] = useState<string>(incomeSources[0]?.id || '');
  const [manualCategory, setManualCategory] = useState<string>('auto');
  
  const { t } = useLanguage();
  const { formatAmount } = useDisplay();

  useEffect(() => {
    if (incomeSources.length > 0 && !incomeSources.some(s => s.id === selectedIncomeSourceId)) {
        setSelectedIncomeSourceId(incomeSources[0].id);
    } else if (incomeSources.length === 0) {
        setSelectedIncomeSourceId('');
    }
  }, [incomeSources, selectedIncomeSourceId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !selectedIncomeSourceId) return;

    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const result = await geminiService.parseTransaction(input, categoryNames);
      
      if (manualCategory !== 'auto') {
          result.category = manualCategory;
      }

      const wasAdded = onTransactionParsed(result, selectedIncomeSourceId);
      if (wasAdded) {
        setSuccess(`¡Listo! ${formatAmount(result.amount)} a ${result.category}.`);
        setInput('');
      } else {
         setError(`No encontramos la categoría "${result.category}".`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al procesar.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
        handleSubmit(e);
    }
  }


  return (
    <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
             <div>
                <label htmlFor="incomeSource-smart-add" className="block text-[10px] font-black text-mango-slate uppercase tracking-widest mb-1.5 ml-1">{t('from_income_source')}</label>
                <select
                    id="incomeSource-smart-add"
                    value={selectedIncomeSourceId}
                    onChange={(e) => setSelectedIncomeSourceId(e.target.value)}
                    className="block w-full px-3 py-3 bg-mango-light border border-mango-divider rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-mango-vibrant text-xs font-bold text-mango-dark"
                    required
                >
                    {incomeSources.map(source => (
                        <option key={source.id} value={source.id}>
                            {source.name}
                        </option>
                    ))}
                </select>
            </div>
            <div>
                <label htmlFor="category-smart-add" className="block text-[10px] font-black text-mango-slate uppercase tracking-widest mb-1.5 ml-1">Categoría</label>
                <select
                    id="category-smart-add"
                    value={manualCategory}
                    onChange={(e) => setManualCategory(e.target.value)}
                    className="block w-full px-3 py-3 bg-mango-light border border-mango-divider rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-mango-vibrant text-xs font-bold text-mango-dark"
                >
                    <option value="auto">✨ Auto-detectar</option>
                    {categoryNames.map(name => (
                        <option key={name} value={name}>{name}</option>
                    ))}
                </select>
            </div>
        </div>

      <form onSubmit={handleSubmit} className="flex items-center space-x-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder='ej. "Cena 25.50"'
          className="flex-grow w-full px-5 py-4 text-mango-dark bg-white border border-mango-divider rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-mango-vibrant font-bold text-lg placeholder:text-mango-divider"
          disabled={isLoading || incomeSources.length === 0}
        />
        <button
          type="submit"
          disabled={isLoading || incomeSources.length === 0}
          className="px-6 py-4 bg-mango-vibrant text-white font-black rounded-2xl hover:bg-mango-orange shadow-lg shadow-mango-vibrant/20 transition-all active:scale-95 disabled:bg-mango-divider disabled:shadow-none flex items-center justify-center min-w-[100px] text-lg uppercase tracking-widest"
        >
          {isLoading ? (
            <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : 'Add'}
        </button>
      </form>
      {error && <p className="text-xs text-red-600 font-bold bg-red-50 p-2 rounded-xl">{error}</p>}
      {success && <p className="text-xs text-mango-leaf font-bold bg-mango-leaf/5 p-2 rounded-xl">{success}</p>}
    </div>
  );
};

export default SmartAddTransaction;
