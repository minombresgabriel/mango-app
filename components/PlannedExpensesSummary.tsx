
import React, { useMemo } from 'react';
import { Category } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { useDisplay } from '../contexts/DisplayContext';

interface PlannedExpensesSummaryProps {
  categories: Category[];
}

const PlannedExpensesSummary: React.FC<PlannedExpensesSummaryProps> = ({ categories }) => {
  const { t } = useLanguage();
  const { formatAmount } = useDisplay();

  const allPlannedExpenses = useMemo(() => {
    return categories
      .flatMap(category => 
        category.plannedExpenses.map(expense => ({
          ...expense,
          categoryName: category.name,
        }))
      )
      .sort((a, b) => {
        if (!a.date) return 1;
        if (!b.date) return -1;
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      });
  }, [categories]);

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-mango-divider animate-fade-in">
      <h2 className="text-xl font-bold text-mango-dark mb-6">{t('upcoming_planned_expenses')}</h2>
      {allPlannedExpenses.length > 0 ? (
        <ul className="space-y-3">
          {allPlannedExpenses.map(expense => (
            <li key={expense.id} className="flex justify-between items-center text-sm p-4 bg-mango-light rounded-2xl border border-mango-divider transition-all hover:border-mango-vibrant/30">
              <div className="flex items-center space-x-4">
                <div className="text-center w-14 flex-shrink-0 bg-white p-2 rounded-xl border border-mango-divider shadow-sm">
                  <p className="text-[10px] font-black text-mango-vibrant uppercase tracking-tighter">
                    {expense.date ? new Date(expense.date).toLocaleDateString('es-VE', { month: 'short', timeZone: 'UTC' }) : '-'}
                  </p>
                  <p className="text-xl font-black text-mango-dark">
                    {expense.date ? new Date(expense.date).getUTCDate() : ''}
                  </p>
                </div>
                <div className="border-l border-mango-divider pl-4">
                  <p className="text-mango-dark font-bold leading-tight mb-0.5">{expense.name}</p>
                  <p className="text-[10px] font-black text-mango-slate uppercase tracking-widest">{expense.categoryName}</p>
                </div>
              </div>
              <p className="text-lg font-black text-mango-dark">{formatAmount(expense.amount)}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-mango-slate font-bold text-center py-8 italic bg-mango-light rounded-2xl border border-dashed border-mango-divider">{t('no_upcoming_planned_expenses')}</p>
      )}
    </div>
  );
};

export default PlannedExpensesSummary;
