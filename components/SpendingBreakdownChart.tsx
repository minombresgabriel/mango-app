
import React, { useMemo, useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Category } from '../types';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';

interface SpendingBreakdownChartProps {
  categories: Category[];
}

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#6b7280', '#14b8a6', '#6366f1', '#d946ef'];

const CustomTooltipContent: React.FC<any> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/80 backdrop-blur-sm p-3 border border-slate-200 rounded-lg shadow-sm">
        <p className="font-bold text-slate-700">{label}</p>
        <p style={{ color: payload[0].fill }}>
            {`Spent: $${payload[0].value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
        </p>
      </div>
    );
  }
  return null;
};

const SpendingBreakdownChart: React.FC<SpendingBreakdownChartProps> = ({ categories }) => {
  const { t } = useLanguage();

  const chartData = useMemo(() => {
    return categories
      .map(cat => ({
        name: cat.name,
        spent: cat.transactions.reduce((sum, t) => sum + t.amount, 0),
      }))
      .filter(item => item.spent > 0)
      .sort((a, b) => b.spent - a.spent);
  }, [categories]);

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm">
      <h2 className="text-xl font-bold text-slate-700 mb-4">{t('spending_breakdown_title')}</h2>
      <div style={{ width: '100%', height: 300 }}>
        {chartData.length > 0 ? (
          <ResponsiveContainer>
            <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tickFormatter={(val) => `$${val}`} stroke="#64748b" tick={{ fontSize: 12 }} />
                <YAxis type="category" dataKey="name" width={80} stroke="#64748b" tick={{ fontSize: 12 }} />
                <Tooltip content={<CustomTooltipContent />} cursor={{fill: 'rgba(241, 245, 249, 0.5)'}}/>
                <Bar dataKey="spent" fill="#8884d8" barSize={20}>
                    {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-slate-500">
            <p>{t('no_data_for_breakdown')}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SpendingBreakdownChart;
