
import React, { useState, useEffect } from 'react';
import { Transaction, IncomeSource } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { useDisplay } from '../contexts/DisplayContext';

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTransaction: (transaction: Omit<Transaction, 'id' | 'ownerId' | 'scope'>) => void;
  onUpdateTransaction: (transaction: Transaction) => void;
  incomeSources: IncomeSource[];
  transactionToEdit: Transaction | null;
}

const AddTransactionModal: React.FC<AddTransactionModalProps> = ({ isOpen, onClose, onAddTransaction, onUpdateTransaction, incomeSources, transactionToEdit }) => {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
  const [incomeSourceId, setIncomeSourceId] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const { t } = useLanguage();
  const { formatAmount } = useDisplay();

  const isEditing = !!transactionToEdit;

  useEffect(() => {
    if (isOpen) {
        setError(null);
        if (isEditing && transactionToEdit) {
            setDescription(transactionToEdit.description);
            setAmount(transactionToEdit.amount.toString());
            setDate(transactionToEdit.date.split('T')[0]);
            setIncomeSourceId(transactionToEdit.incomeSourceId);
        } else {
            setDescription('');
            setAmount('');
            setDate(new Date().toISOString().split('T')[0]);
            if (incomeSources.length > 0) {
                setIncomeSourceId(incomeSources[0].id);
            } else {
                setIncomeSourceId('');
            }
        }
    }
  }, [isOpen, isEditing, transactionToEdit, incomeSources]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedDescription = description.trim();
    const parsedAmount = parseFloat(amount);

    if (!trimmedDescription) {
        setError("La descripción no puede estar vacía.");
        return;
    }

    if (isNaN(parsedAmount) || parsedAmount <= 0) {
        setError("Ingresa una cantidad válida.");
        return;
    }
    
    if (!incomeSourceId) {
        setError("Selecciona una fuente de ingresos.");
        return;
    }

    const transactionDate = date ? new Date(date).toISOString() : new Date().toISOString();

    if (isEditing && transactionToEdit) {
        onUpdateTransaction({
            ...transactionToEdit,
            description: trimmedDescription,
            amount: parsedAmount,
            date: transactionDate,
            incomeSourceId,
        });
    } else {
        onAddTransaction({
          description: trimmedDescription,
          amount: parsedAmount,
          date: transactionDate,
          incomeSourceId,
        });
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-mango-dark/60 backdrop-blur-sm flex justify-center items-end sm:items-center z-50 p-0 sm:p-4" onClick={onClose}>
      <div className="bg-white rounded-t-3xl sm:rounded-3xl p-8 w-full max-w-md shadow-2xl animate-fade-in border-t sm:border border-mango-divider" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-black text-mango-dark">{isEditing ? `${t('edit')} Gasto` : 'Nuevo Mango Gastado'}</h2>
            <button onClick={onClose} className="p-2 text-mango-slate hover:text-mango-dark transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="description" className="block text-xs font-black text-mango-slate uppercase tracking-widest mb-2 ml-1">{t('description')}</label>
            <input
              type="text"
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-5 py-4 text-mango-dark bg-mango-light border border-mango-divider rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-mango-vibrant font-bold text-base"
              required
              autoFocus
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="amount" className="block text-xs font-black text-mango-slate uppercase tracking-widest mb-2 ml-1">{t('amount')}</label>
              <input
                type="number"
                id="amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-5 py-4 text-mango-dark bg-mango-light border border-mango-divider rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-mango-vibrant font-black text-base"
                placeholder="0.00"
                required
              />
            </div>
            <div>
              <label htmlFor="date" className="block text-xs font-black text-mango-slate uppercase tracking-widest mb-2 ml-1">Fecha</label>
              <input
                type="date"
                id="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-5 py-4 text-mango-dark bg-mango-light border border-mango-divider rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-mango-vibrant font-bold text-sm"
                required
              />
            </div>
          </div>
           <div>
            <label htmlFor="incomeSource" className="block text-xs font-black text-mango-slate uppercase tracking-widest mb-2 ml-1">¿De qué fuente?</label>
            <select
                id="incomeSource"
                value={incomeSourceId}
                onChange={(e) => setIncomeSourceId(e.target.value)}
                className="w-full px-5 py-4 text-mango-dark bg-mango-light border border-mango-divider rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-mango-vibrant font-bold text-sm"
                required
            >
                <option value="" disabled>Selecciona una fuente</option>
                {incomeSources.map(source => (
                    <option key={source.id} value={source.id}>
                        {source.name} ({formatAmount(source.amount)})
                    </option>
                ))}
            </select>
          </div>
          {error && <p className="text-xs text-red-600 font-bold bg-red-50 p-3 rounded-xl border border-red-100">{error}</p>}
          <div className="flex space-x-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-4 bg-white border-2 border-mango-divider text-mango-slate font-black rounded-2xl hover:bg-mango-light transition-all uppercase tracking-widest text-xs">{t('cancel')}</button>
            <button type="submit" className="flex-[2] px-4 py-4 bg-mango-vibrant text-white font-black rounded-2xl hover:bg-mango-orange shadow-lg shadow-mango-vibrant/20 transition-all uppercase tracking-widest text-sm">{isEditing ? t('settings_save_changes') : t('add')}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTransactionModal;
