import React, { useMemo, useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { BudgetData } from '../types';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';

interface IncomeVsSpentChartProps {
  budgets: Record<string, BudgetData>;
  currentMonth: string;
}

const CustomTooltipContent: React.FC<any> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/80 backdrop-blur-sm p-3 border border-slate-200 rounded-lg shadow-sm">
        <p className="font-bold text-slate-700">{label}</p>
        {payload.map((pld: any, index: number) => (
          <p key={index} style={{ color: pld.color }}>
            {`${pld.name}: $${pld.value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const IncomeVsSpentChart: React.FC<IncomeVsSpentChartProps> = ({ budgets, currentMonth }) => {
  const { theme } = useTheme();
  const [primaryColor, setPrimaryColor] = useState('#10b981');
  const { t } = useLanguage();

  useEffect(() => {
    const color = getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim();
    setPrimaryColor(color);
  }, [theme]);

  // FIX: Use stable keys for chart data to avoid TypeScript errors with dynamic keys.
  // The `dataKey` prop in Recharts should be a string literal for type safety.
  // Display names are now passed via the `name` prop for localization, which resolves the error.
  const chartData = useMemo(() => {
    const getPastMonths = (currentMonthStr: string, count: number): string[] => {
      const months: string[] = [];
      const [year, month] = currentMonthStr.split('-').map(Number);
      const currentDate = new Date(Date.UTC(year, month - 1, 15));

      for (let i = 0; i < count; i++) {
        months.push(currentDate.toISOString().slice(0, 7));
        currentDate.setUTCMonth(currentDate.getUTCMonth() - 1);
      }
      return months.reverse();
    };

    const last6Months = getPastMonths(currentMonth, 6);

    return last6Months.map(monthKey => {
      const budget = budgets[monthKey];
      const monthLabel = new Date(`${monthKey}-15T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });

      if (!budget) {
        return { month: monthLabel, income: 0, spent: 0 };
      }

      const totalIncome = budget.incomeSources.reduce((sum, s) => sum + s.amount, 0);
      const totalSpent = budget.categories.reduce((sum, cat) => sum + cat.transactions.reduce((tsum, t) => tsum + t.amount, 0), 0);
      
      return {
          month: monthLabel,
          income: totalIncome,
          spent: totalSpent,
      };
    });
  }, [budgets, currentMonth]);

  const hasData = useMemo(() => chartData.some(d => d.income > 0 || d.spent > 0), [chartData]);

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm">
      <h2 className="text-xl font-bold text-slate-700 mb-4">{t('income_vs_spent_title')}</h2>
      <div style={{ width: '100%', height: 300 }}>
        {hasData ? (
          <ResponsiveContainer>
            <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#64748b" />
              <YAxis tickFormatter={(val) => val > 0 ? `$${(val/1000).toFixed(0)}k` : '$0'} tick={{ fontSize: 12 }} stroke="#64748b" />
              <Tooltip content={<CustomTooltipContent />} />
              <Legend />
              <Line type="monotone" dataKey="income" name={t('income')} stroke={primaryColor} strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="spent" name={t('spent')} stroke="#ef4444" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-slate-500">
            <p>{t('not_enough_data_for_income_trend')}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default IncomeVsSpentChart;