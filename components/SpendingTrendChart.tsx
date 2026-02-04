
import React, { useMemo, useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Category } from '../types';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useDisplay } from '../contexts/DisplayContext';

interface SpendingTrendChartProps {
  categories: Category[];
  totalPlanned: number;
  currentMonth: string;
}

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
  const { t } = useLanguage();
  const { formatAmount } = useDisplay();
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/95 backdrop-blur-md p-4 border border-mango-divider rounded-2xl shadow-xl">
        <p className="font-black text-mango-dark text-[10px] uppercase tracking-widest mb-2 border-b border-mango-divider pb-2">{`${t('day')} ${label}`}</p>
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

const SpendingTrendChart: React.FC<SpendingTrendChartProps> = ({ categories, totalPlanned, currentMonth }) => {
  const { theme } = useTheme(); 
  const [primaryColor, setPrimaryColor] = useState('#FFBF00');
  const { t } = useLanguage();

  useEffect(() => {
    const color = getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim();
    setPrimaryColor(color);
  }, [theme]);

  const chartData = useMemo(() => {
    const [year, month] = currentMonth.split('-').map(Number);
    const daysInMonth = new Date(year, month, 0).getDate();
    
    const allTransactions = categories.flatMap(c => c.transactions);
    
    const dailySpending = Array(daysInMonth).fill(0);
    allTransactions.forEach(t => {
      const transactionDate = new Date(t.date);
      if(transactionDate.getUTCFullYear() === year && transactionDate.getUTCMonth() + 1 === month){
        const day = transactionDate.getUTCDate() - 1;
        if(day >= 0 && day < daysInMonth){
          dailySpending[day] += t.amount;
        }
      }
    });

    const idealPace = totalPlanned > 0 ? totalPlanned / daysInMonth : 0;
    
    let cumulativeSpent = 0;
    const data = Array.from({ length: daysInMonth }, (_, i) => {
      cumulativeSpent += dailySpending[i];
      return {
        day: i + 1,
        [t('summary_spent')]: cumulativeSpent,
        [t('budget_pace')]: (i + 1) * idealPace,
      };
    });

    return data;
  }, [categories, totalPlanned, currentMonth, t]);
  
  const hasSpending = chartData.some(d => d[t('summary_spent')] > 0);

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-mango-divider">
      <h2 className="text-xl font-bold text-mango-dark mb-6 leading-tight">{t('spending_trend')}</h2>
      <div style={{ width: '100%', height: 300 }}>
        {hasSpending || totalPlanned > 0 ? (
          <ResponsiveContainer>
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E1E8ED" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 10, fontWeight: 'bold', fill: '#5A6D7C' }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={(val) => val > 0 ? `${(val/1000).toFixed(0)}k` : '0'} tick={{ fontSize: 10, fontWeight: 'bold', fill: '#5A6D7C' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em' }} />
              <Line type="monotone" name={t('summary_spent')} dataKey={t('summary_spent')} stroke="#ef4444" strokeWidth={4} dot={false} strokeLinecap="round" />
              {totalPlanned > 0 && <Line type="monotone" name={t('budget_pace')} dataKey={t('budget_pace')} stroke={primaryColor} strokeDasharray="6 6" strokeWidth={2} dot={false} />}
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-mango-slate font-bold italic py-10 bg-mango-light rounded-3xl border border-dashed border-mango-divider">
            <p>{t('plan_budget_to_see_trend')}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SpendingTrendChart;
