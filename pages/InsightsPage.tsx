
import React, { useMemo } from 'react';
import { BudgetData } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import AIInsights from '../components/AIInsights';
import SpendingBreakdownChart from '../components/SpendingBreakdownChart';
import IncomeVsSpentChart from '../components/IncomeVsSpentChart';

interface InsightsPageProps {
  budgets: Record<string, BudgetData>;
  currentMonth: string;
}

const InsightsPage: React.FC<InsightsPageProps> = ({ budgets, currentMonth }) => {
  const { t } = useLanguage();
  
  const currentBudgetData = useMemo(() => {
    return budgets[currentMonth] || { categories: [] };
  }, [budgets, currentMonth]);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-slate-800">{t('insights_title')}</h1>
      
      <AIInsights budgets={budgets} currentMonth={currentMonth} />

      <IncomeVsSpentChart budgets={budgets} currentMonth={currentMonth} />

      <SpendingBreakdownChart categories={currentBudgetData.categories} />
    </div>
  );
};

export default InsightsPage;
