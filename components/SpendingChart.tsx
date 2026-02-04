
import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Category } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { useDisplay } from '../contexts/DisplayContext';

interface SpendingChartProps {
  categories: Category[];
}

const COLORS = ['#FFBF00', '#FF8C00', '#2E8B57', '#36454F', '#5A6D7C', '#ef4444'];

const SpendingChart: React.FC<SpendingChartProps> = ({ categories }) => {
  const { t } = useLanguage();
  const { formatAmount } = useDisplay();
  
  const chartData = useMemo(() => {
    return categories
      .map(cat => ({
        name: cat.name,
        value: cat.transactions.reduce((sum, t) => sum + t.amount, 0),
      }))
      .filter(item => item.value > 0);
  }, [categories]);

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-mango-divider">
      <h2 className="text-xl font-bold text-mango-dark mb-6 leading-tight">{t('spending_overview')}</h2>
      <div style={{ width: '100%', height: 300 }}>
        {chartData.length > 0 ? (
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={80}
                stroke="none"
                dataKey="value"
                nameKey="name"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.1)' }} formatter={(value: number) => formatAmount(value)} />
              <Legend wrapperStyle={{ fontSize: 10, fontWeight: 'bold' }} />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-mango-slate font-bold italic py-10 bg-mango-light rounded-3xl border border-dashed border-mango-divider">
            <p>{t('no_spending_to_display')}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SpendingChart;
