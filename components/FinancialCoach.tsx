
import React, { useState, useEffect, useCallback } from 'react';
import { BudgetData, Insight } from '../types';
import { geminiService } from '../services/geminiService';
import { useLanguage } from '../contexts/LanguageContext';

interface FinancialCoachProps {
  budgets: Record<string, BudgetData>;
  currentMonth: string;
}

const InsightItem: React.FC<{ insight: Insight }> = ({ insight }) => {
    const iconMap = {
        warning: <span className="text-mango-orange">🥭</span>,
        praise: <span className="text-mango-leaf">🌿</span>,
        info: <span className="text-mango-vibrant">✨</span>,
    };
    return (
        <div className="flex items-start space-x-3 bg-mango-light p-4 rounded-2xl border border-mango-divider shadow-sm">
            <div className="flex-shrink-0 text-xl mt-0.5">{iconMap[insight.type]}</div>
            <p className="text-mango-dark text-sm font-medium leading-relaxed">{insight.message}</p>
        </div>
    );
};

const FinancialCoach: React.FC<FinancialCoachProps> = ({ budgets, currentMonth }) => {
  const [insights, setInsights] = useState<Insight[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [key, setKey] = useState(0); // Used to force re-fetch
  const { t } = useLanguage();

  const fetchAdvice = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setInsights(null);

    try {
      const sortedMonths = Object.keys(budgets).sort().reverse();
      const analysisMonths = sortedMonths.slice(0, 4); 

      if (analysisMonths.length < 1) {
        setInsights([{ type: 'info', message: t('coach_start_budgeting') }]);
        setIsLoading(false);
        return;
      }

      const dataForPrompt = analysisMonths.map(month => {
        const budgetData = budgets[month];
        if (!budgetData) return null;

        const totalIncome = budgetData.incomeSources.reduce((sum, s) => sum + s.amount, 0);
        const totalPlanned = budgetData.categories.reduce((sum, c) => sum + c.planned, 0);
        const totalSpent = budgetData.categories.reduce((sum, c) => sum + c.transactions.reduce((tsum, t) => tsum + t.amount, 0), 0);
        
        return {
            month,
            totalIncome: totalIncome.toFixed(2),
            totalPlanned: totalPlanned.toFixed(2),
            totalSpent: totalSpent.toFixed(2),
            isBalanced: (totalIncome - totalPlanned).toFixed(2),
            categorySpending: budgetData.categories.map(c => ({
                name: c.name,
                planned: c.planned,
                spent: c.transactions.reduce((sum, t) => sum + t.amount, 0)
            })).filter(c => c.spent > 0 || c.planned > 0)
        };
      }).filter(Boolean);
      
      if(dataForPrompt.length === 0 || (dataForPrompt[0] && dataForPrompt[0].totalSpent === '0.00')) {
         setInsights([{ type: 'info', message: t('coach_add_transactions') }]);
         setIsLoading(false);
         return;
      }

      const result = await geminiService.getFinancialAdvice({
        current_month: currentMonth,
        recent_budgets: dataForPrompt
      });

      setInsights(result);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al conectar con Mango Coach.');
      setInsights(null);
    } finally {
      setIsLoading(false);
    }
  }, [budgets, currentMonth, key, t]); 

  useEffect(() => {
    fetchAdvice();
  }, [fetchAdvice]);
  
  const handleRefresh = () => {
    setKey(prev => prev + 1);
  }

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="space-y-3 animate-pulse" aria-live="polite" aria-busy="true">
            <div className="h-12 bg-mango-light rounded-2xl w-full"></div>
            <div className="h-12 bg-mango-light rounded-2xl w-5/6"></div>
        </div>
      );
    }
    if (error) {
      return <p className="text-xs text-red-500 font-bold bg-red-50 p-4 rounded-2xl">{error}</p>;
    }
    if (insights) {
      return (
        <div className="space-y-3">
            {insights.map((insight, index) => <InsightItem key={index} insight={insight} />)}
        </div>
      );
    }
    return null;
  }

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-mango-divider">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center space-x-3">
          <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-gradient-to-br from-mango-vibrant to-mango-orange flex items-center justify-center text-white shadow-lg shadow-mango-vibrant/20">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
          </div>
          <h2 className="text-xl font-bold text-mango-dark leading-tight">{t('financial_coach_title')}</h2>
        </div>
        <button onClick={handleRefresh} disabled={isLoading} className="p-3 text-mango-slate hover:text-mango-vibrant hover:bg-mango-light rounded-2xl transition-all disabled:opacity-50" aria-label={t('refresh_advice')}>
            <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 ${isLoading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M4 4v5h5M20 20v-5h-5M4 4l1.72-1.72a9 9 0 0112.56 0l1.72 1.72M20 20l-1.72 1.72a9 9 0 01-12.56 0L4 20" /></svg>
        </button>
      </div>
      <div className="min-h-[100px]">
        {renderContent()}
      </div>
    </div>
  );
};

export default FinancialCoach;
