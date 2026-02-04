
import React, { useState, useEffect, useCallback } from 'react';
import { BudgetData, ComprehensiveInsight } from '../types';
import { geminiService } from '../services/geminiService';
import { useLanguage } from '../contexts/LanguageContext';

interface AIInsightsProps {
  budgets: Record<string, BudgetData>;
  currentMonth: string;
}

const InsightCard: React.FC<{ insight: ComprehensiveInsight }> = ({ insight }) => {
    return (
        <div className="flex items-start space-x-4 bg-slate-50 p-4 rounded-lg">
            <div className="flex-shrink-0 text-3xl mt-0.5">{insight.emoji}</div>
            <div>
                <h3 className="font-bold text-slate-800">{insight.title}</h3>
                <p className="text-slate-600 leading-relaxed text-sm">{insight.message}</p>
            </div>
        </div>
    );
};

const AIInsights: React.FC<AIInsightsProps> = ({ budgets, currentMonth }) => {
  const [insights, setInsights] = useState<ComprehensiveInsight[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [key, setKey] = useState(0); 
  const { t } = useLanguage();

  const fetchInsights = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setInsights(null);

    try {
      const sortedMonths = Object.keys(budgets).sort().reverse();
      const analysisMonths = sortedMonths.slice(0, 4);

      if (analysisMonths.length < 1) {
        setIsLoading(false);
        return;
      }

      const dataForPrompt = analysisMonths.map(month => {
        const budgetData = budgets[month];
        if (!budgetData) return null;

        const totalIncome = budgetData.incomeSources.reduce((sum, s) => sum + s.amount, 0);
        const totalSpent = budgetData.categories.reduce((sum, c) => sum + c.transactions.reduce((tsum, t) => tsum + t.amount, 0), 0);
        
        return {
            month,
            totalIncome: totalIncome.toFixed(2),
            totalSpent: totalSpent.toFixed(2),
            surplus: (totalIncome - totalSpent).toFixed(2),
            categorySpending: budgetData.categories.map(c => ({
                name: c.name,
                spent: c.transactions.reduce((sum, t) => sum + t.amount, 0)
            })).filter(c => c.spent > 0)
        };
      }).filter(Boolean);
      
      if(dataForPrompt.length === 0 || !dataForPrompt.some(d => d && parseFloat(d.totalSpent) > 0)) {
         setIsLoading(false);
         return;
      }

      const result = await geminiService.getComprehensiveInsights({
        current_month: currentMonth,
        recent_budgets: dataForPrompt
      });

      setInsights(result);

    } catch (err) {
      setError(t('insights_error'));
      setInsights(null);
    } finally {
      setIsLoading(false);
    }
  }, [budgets, currentMonth, key, t]); 

  useEffect(() => {
    fetchInsights();
  }, [fetchInsights]);
  
  const handleRefresh = () => {
    setKey(prev => prev + 1);
  }

  const renderContent = () => {
    if (isLoading) {
      return <p className="text-center text-slate-500">{t('generating_insights')}</p>;
    }
    if (error) {
      return <p className="text-center text-red-600">{error}</p>;
    }
    if (insights) {
      return (
        <div className="space-y-3">
            {insights.map((insight, index) => <InsightCard key={index} insight={insight} />)}
        </div>
      );
    }
    return <p className="text-center text-slate-500">{t('coach_add_transactions')}</p>;
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-slate-700">{t('ai_analysis_title')}</h2>
        <button onClick={handleRefresh} disabled={isLoading} className="p-2 text-slate-500 hover:bg-slate-100 rounded-full disabled:opacity-50 disabled:cursor-wait" aria-label={t('refresh_advice')}>
            <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${isLoading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h5M20 20v-5h-5M4 4l1.72-1.72a9 9 0 0112.56 0l1.72 1.72M20 20l-1.72 1.72a9 9 0 01-12.56 0L4 20" /></svg>
        </button>
      </div>
      <div className="min-h-[72px]">
        {renderContent()}
      </div>
    </div>
  );
};

export default AIInsights;
