
import React, { useState, useEffect } from 'react';
import { PlannedExpense } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface PlannedExpenseFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (expense: Omit<PlannedExpense, 'id'> & { id?: string }) => void;
  expenseToEdit: PlannedExpense | null;
}

const PlannedExpenseFormModal: React.FC<PlannedExpenseFormModalProps> = ({ isOpen, onClose, onSave, expenseToEdit }) => {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { t } = useLanguage();

  const isEditing = !!expenseToEdit;

  useEffect(() => {
    if (isOpen) {
        setError(null);
        if (isEditing && expenseToEdit) {
            setName(expenseToEdit.name);
            setAmount(expenseToEdit.amount.toString());
            setDate(expenseToEdit.date ? expenseToEdit.date.split('T')[0] : '');
        } else {
            setName('');
            setAmount('');
            setDate('');
        }
    }
  }, [isOpen, isEditing, expenseToEdit]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const parsedAmount = parseFloat(amount);

    if (!trimmedName) {
        setError("La descripción no puede estar vacía.");
        return;
    }

    if (isNaN(parsedAmount) || parsedAmount <= 0) {
        setError("Ingresa una cantidad válida.");
        return;
    }

    onSave({
        id: expenseToEdit?.id,
        name: trimmedName,
        amount: parsedAmount,
        date: date || undefined,
    });
    
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-mango-dark/60 backdrop-blur-sm flex justify-center items-end sm:items-center z-[60] p-0 sm:p-4" onClick={onClose}>
      <div className="bg-white rounded-t-3xl sm:rounded-3xl p-8 w-full max-w-md shadow-2xl animate-fade-in border-t sm:border border-mango-divider" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-black text-mango-dark">{isEditing ? 'Editar Gasto' : 'Nuevo Gasto Planeado'}</h2>
            <button onClick={onClose} className="p-2 text-mango-slate hover:text-mango-dark transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="expense-name" className="block text-xs font-black text-mango-slate uppercase tracking-widest mb-2 ml-1">{t('description')}</label>
            <input
              type="text"
              id="expense-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-5 py-4 text-mango-dark bg-mango-light border border-mango-divider rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-mango-vibrant font-bold text-base"
              required
              autoFocus
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="expense-amount" className="block text-xs font-black text-mango-slate uppercase tracking-widest mb-2 ml-1">{t('amount')}</label>
              <input
                type="number"
                id="expense-amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-5 py-4 text-mango-dark bg-mango-light border border-mango-divider rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-mango-vibrant font-black text-base"
                placeholder="0.00"
                required
              />
            </div>
             <div>
                <label htmlFor="expense-date" className="block text-xs font-black text-mango-slate uppercase tracking-widest mb-2 ml-1">Fecha (Opcional)</label>
                <input
                  type="date"
                  id="expense-date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-5 py-4 text-mango-dark bg-mango-light border border-mango-divider rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-mango-vibrant font-bold text-sm"
                />
              </div>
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

export default PlannedExpenseFormModal;
