
import React, { useMemo, useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { BudgetData } from '../types';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useDisplay } from '../contexts/DisplayContext';

interface MonthlyTrendChartProps {
  budgets: Record<string, BudgetData>;
  currentMonth: string;
}

const CATEGORY_COLORS = ['#FF8C00', '#FFBF00', '#2E8B57', '#36454F', '#5A6D7C'];

const CustomTooltipContent: React.FC<any> = ({ active, payload, label }) => {
  const { formatAmount } = useDisplay();
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/95 backdrop-blur-md p-4 border border-mango-divider rounded-2xl shadow-xl">
        <p className="font-black text-mango-dark text-[10px] uppercase tracking-widest mb-2 border-b border-mango-divider pb-2">{label}</p>
        {payload.map((pld: any, index: number) => (
          <p key={index} className="text-xs font-bold flex items-center space-x-2 py-1" style={{ color: pld.color }}>
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: pld.color }}></span>
            <span>{`${pld.name}: ${formatAmount(pld.value)}`}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const MonthlyTrendChart: React.FC<MonthlyTrendChartProps> = ({ budgets, currentMonth }) => {
  const { theme } = useTheme();
  const [primaryColor, setPrimaryColor] = useState('#FFBF00');
  const { t } = useLanguage();

  useEffect(() => {
    const color = getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim();
    setPrimaryColor(color);
  }, [theme]);

  const { chartData, topCategoryNames } = useMemo(() => {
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
    
    const categorySpendingTotals = new Map<string, number>();
    (Object.values(budgets) as BudgetData[]).forEach(budget => {
        budget.categories.forEach(cat => {
            if (cat.isPersonal) return;
            const spent = cat.transactions.reduce((sum, t) => sum + t.amount, 0);
            categorySpendingTotals.set(cat.name, (categorySpendingTotals.get(cat.name) || 0) + spent);
        });
    });

    const localTopCategoryNames = Array.from(categorySpendingTotals.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
        .map(entry => entry[0]);

    const localChartData = last6Months.map(monthKey => {
      const budget = budgets[monthKey];
      const monthLabel = new Date(`${monthKey}-15T12:00:00Z`).toLocaleDateString('es-VE', { month: 'short', timeZone: 'UTC' });

      if (!budget) {
        const emptyMonth: { [key: string]: any } = { month: monthLabel, [t('chart_total_spent')]: 0, [t('chart_total_planned')]: 0 };
        localTopCategoryNames.forEach(name => emptyMonth[name] = 0);
        return emptyMonth;
      }

      const totalSpent = budget.categories.reduce((sum, cat) => sum + cat.transactions.reduce((tsum, t) => tsum + t.amount, 0), 0);
      const totalPlanned = budget.categories.reduce((sum, cat) => sum + cat.planned, 0);
      
      const monthData: { [key: string]: string | number } = {
          month: monthLabel,
          [t('chart_total_spent')]: totalSpent,
          [t('chart_total_planned')]: totalPlanned,
      };
      
      localTopCategoryNames.forEach(catName => {
          const category = budget.categories.find(c => c.name === catName);
          const categorySpent = category ? category.transactions.reduce((sum, t) => sum + t.amount, 0) : 0;
          monthData[catName] = categorySpent;
      });

      return monthData;
    });

    return { chartData: localChartData, topCategoryNames: localTopCategoryNames };
  }, [budgets, currentMonth, t]);

  const hasData = useMemo(() => chartData.some(d => (d[t('chart_total_spent')] as number) > 0 || (d[t('chart_total_planned')] as number) > 0), [chartData, t]);

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-mango-divider">
      <h2 className="text-xl font-bold text-mango-dark mb-6 leading-tight">{t('monthly_spending_trends')}</h2>
      <div style={{ width: '100%', height: 300 }}>
        {hasData ? (
          <ResponsiveContainer>
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E1E8ED" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 10, fontWeight: 'bold', fill: '#5A6D7C' }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={(val) => val > 0 ? `${(val/1000).toFixed(0)}k` : '0'} tick={{ fontSize: 10, fontWeight: 'bold', fill: '#5A6D7C' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltipContent />} />
              <Legend wrapperStyle={{ fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em' }} />
              <Line type="monotone" name={t('chart_total_spent')} dataKey={t('chart_total_spent')} stroke="#3b82f6" strokeWidth={4} dot={false} strokeLinecap="round" />
              <Line type="monotone" name={t('chart_total_planned')} dataKey={t('chart_total_planned')} stroke={primaryColor} strokeDasharray="6 6" strokeWidth={2} dot={false} />
              {topCategoryNames.map((catName, index) => (
                <Line 
                    key={catName}
                    type="monotone" 
                    dataKey={catName} 
                    stroke={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} 
                    strokeWidth={1.5} 
                    dot={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-mango-slate font-bold italic py-10 bg-mango-light rounded-3xl border border-dashed border-mango-divider">
            <p>{t('not_enough_data_for_trend')}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MonthlyTrendChart;
