
import React, { useMemo } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useDisplay } from '../contexts/DisplayContext';

interface BudgetSummaryProps {
  income: number;
  planned: number;
  spent: number;
  remainingToBudget: number;
  currentMonth: string;
}

const SummaryCard: React.FC<{ title: string; amount: number; colorClass?: string; isPrimary?: boolean; icon?: string }> = ({ title, amount, colorClass = 'text-mango-dark', isPrimary = false, icon }) => {
    const { formatAmount } = useDisplay();
    return (
        <div className={`p-5 rounded-3xl transition-all ${isPrimary ? 'bg-white shadow-[0_8px_30px_rgba(255,191,0,0.1)] border border-mango-vibrant/20' : 'bg-white border border-mango-divider shadow-sm'}`}>
            <div className="flex items-center space-x-2 mb-2">
                {icon && <span className="text-xl">{icon}</span>}
                <p className="text-[10px] font-black text-mango-slate uppercase tracking-[0.15em]">{title}</p>
            </div>
            <p className={`text-2xl font-bold ${colorClass}`}>
                {formatAmount(amount)}
            </p>
        </div>
    );
};


const BudgetSummary: React.FC<BudgetSummaryProps> = ({ income, planned, spent, remainingToBudget, currentMonth }) => {
  const { t } = useLanguage();
  const { formatAmount } = useDisplay();
  const remainingColor = remainingToBudget > 0 ? 'text-mango-leaf' : remainingToBudget < 0 ? 'text-red-500' : 'text-mango-vibrant';

  const dailyAvg = useMemo(() => {
    const today = new Date();
    const [year, month] = currentMonth.split('-').map(Number);
    const isCurrentMonth = today.getFullYear() === year && today.getMonth() + 1 === month;
    const days = isCurrentMonth ? today.getDate() : new Date(year, month, 0).getDate();
    const daysElapsed = Math.max(days, 1);
    return spent > 0 ? spent / daysElapsed : 0;
  }, [spent, currentMonth]);

  return (
    <div className="grid grid-cols-2 gap-4 animate-fade-in">
        <div className="col-span-2">
            <SummaryCard title={t('summary_income')} amount={income} isPrimary={true} icon="🥭" colorClass="text-mango-vibrant text-3xl font-black"/>
        </div>
        <SummaryCard title={t('summary_spent')} amount={spent} />
        <SummaryCard title={t('summary_planned')} amount={planned} />
        <SummaryCard title={t('summary_daily_avg')} amount={dailyAvg} />
        <SummaryCard title={t('summary_left_to_budget')} amount={remainingToBudget} colorClass={remainingColor} />
    </div>
  );
};

export default BudgetSummary;
