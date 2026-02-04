
import React, { useState, useEffect } from 'react';
import { ParsedTransaction, IncomeSource } from '../types';
import { geminiService } from '../services/geminiService';
import { useLanguage } from '../contexts/LanguageContext';
import { useDisplay } from '../contexts/DisplayContext';

interface QuickAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTransactionParsed: (transaction: ParsedTransaction, incomeSourceId: string) => boolean;
  categoryNames: string[];
  incomeSources: IncomeSource[];
}

const QuickAddModal: React.FC<QuickAddModalProps> = ({ isOpen, onClose, onTransactionParsed, categoryNames, incomeSources }) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [selectedIncomeSourceId, setSelectedIncomeSourceId] = useState<string>('');
  const [manualCategory, setManualCategory] = useState<string>('auto'); // 'auto' or category name
  
  const { t } = useLanguage();
  const { formatAmount } = useDisplay();

  useEffect(() => {
    if (isOpen) {
        if (incomeSources.length > 0) {
            setSelectedIncomeSourceId(incomeSources[0].id);
        } else {
            setSelectedIncomeSourceId('');
        }
        setManualCategory('auto');
    }
  }, [isOpen, incomeSources]);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !selectedIncomeSourceId) {
        if (!selectedIncomeSourceId) {
            setError("Por favor, añade una fuente primero.");
        }
        return;
    }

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
        setSuccess(`¡Cosechaste! ${formatAmount(result.amount)} en ${result.category}.`);
        setInput('');
        setTimeout(() => {
          onClose();
        }, 1200);
      } else {
         setError(`No encontramos la categoría "${result.category}".`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ocurrió un error inesperado.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setInput('');
    setError(null);
    setSuccess(null);
    setIsLoading(false);
    setSelectedIncomeSourceId('');
    onClose();
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex justify-center items-end sm:items-center z-50 p-0 sm:p-4" onClick={handleClose}>
      <div className="bg-white rounded-t-3xl sm:rounded-2xl p-6 w-full max-w-md shadow-2xl animate-fade-in border-t sm:border border-slate-200" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-slate-800">Añadir Mango</h2>
            <button onClick={handleClose} className="p-2 text-slate-400 hover:text-slate-600 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-2 gap-3">
                <div>
                    <label htmlFor="quick-add-income-source" className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">{t('from_income_source')}</label>
                    <select
                        id="quick-add-income-source"
                        value={selectedIncomeSourceId}
                        onChange={(e) => setSelectedIncomeSourceId(e.target.value)}
                        className="block w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-mango-vibrant text-xs font-bold text-slate-700"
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
                    <label htmlFor="quick-add-category" className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Categoría</label>
                    <select
                        id="quick-add-category"
                        value={manualCategory}
                        onChange={(e) => setManualCategory(e.target.value)}
                        className="block w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-mango-vibrant text-xs font-bold text-slate-700"
                    >
                        <option value="auto">✨ Auto-detectar</option>
                        {categoryNames.map(name => (
                            <option key={name} value={name}>{name}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div>
                <label htmlFor="quick-add-input" className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">¿En qué se fue ese mango?</label>
                <div className="relative">
                    <input
                        type="text"
                        id="quick-add-input"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        className="w-full px-4 py-4 pr-12 text-slate-900 bg-white border border-slate-300 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-mango-vibrant text-lg font-bold placeholder:text-slate-200"
                        placeholder="ej. Café 1.50"
                        required
                        autoFocus
                        disabled={isLoading || incomeSources.length === 0}
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2">
                        {isLoading ? (
                            <svg className="animate-spin h-6 w-6 text-mango-vibrant" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        ) : (
                             <svg className="h-6 w-6 text-mango-vibrant/30" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                        )}
                    </div>
                </div>
                <p className="text-[10px] text-slate-400 mt-2 ml-1 italic">Dinos qué compraste y cuánto. Mango hace el resto.</p>
            </div>

            {error && <p className="text-sm text-red-500 font-bold bg-red-50 p-3 rounded-xl border border-red-100">{error}</p>}
            {success && <p className="text-sm text-mango-leaf font-bold bg-green-50 p-3 rounded-xl border border-green-100">{success}</p>}

            <button 
                type="submit" 
                disabled={isLoading || incomeSources.length === 0} 
                className="w-full py-4 bg-mango-vibrant text-white font-black rounded-2xl hover:bg-mango-orange shadow-lg shadow-mango-vibrant/20 transition-all active:scale-[0.98] disabled:bg-slate-200 disabled:shadow-none flex justify-center items-center text-lg uppercase tracking-widest"
            >
                {isLoading ? 'Cosechando...' : 'Cosechar Gasto'}
            </button>
        </form>
      </div>
    </div>
  );
};

export default QuickAddModal;
