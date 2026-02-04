
import React, { useMemo, useState } from 'react';
import { Category, ParsedTransaction, BudgetData, IncomeSource, Goal, Debt } from '../types';
import BudgetSummary from '../components/BudgetSummary';
import SpendingChart from '../components/SpendingChart';
import SmartAddTransaction from '../components/SmartAddTransaction';
import SpendingTrendChart from '../components/SpendingTrendChart';
import FinancialCoach from '../components/FinancialCoach';
import { useLanguage } from '../contexts/LanguageContext';
import { useDisplay } from '../contexts/DisplayContext';
import MonthlyTrendChart from '../components/MonthlyTrendChart';
import { GoalIcons, iconBgColors } from '../components/GoalIcons';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

interface HomePageProps {
  income: number;
  planned: number;
  spent: number;
  remainingToBudget: number;
  categories: Category[];
  onSmartAddTransaction: (transaction: ParsedTransaction, incomeSourceId: string) => boolean;
  categoryNames: string[];
  currentMonth: string;
  budgets: Record<string, BudgetData>;
  incomeSources: IncomeSource[];
  goals: Goal[];
  debts: Debt[];
}

const DEBT_COLORS = ['#FF8C00', '#FFBF00', '#2E8B57', '#36454F', '#5A6D7C'];

const categoryIcons: Record<string, string> = {
    housing: '🏡',
    transportation: '🚗',
    food: '🍔',
    utilities: '💡',
    personal: '🧑',
    health: '❤️',
    savings: '💰',
    entertainment: '🎬',
    default: '🛒',
};

const getCategoryIcon = (name: string) => {
    const lowerName = name.toLowerCase();
    return categoryIcons[lowerName] || categoryIcons.default;
}

const PaymentRemindersWidget: React.FC<{ debts: Debt[] }> = ({ debts }) => {
    const { t } = useLanguage();
    const { formatAmount } = useDisplay();
    
    const reminders = useMemo(() => {
        const today = new Date();
        const currentDay = today.getDate();
        const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();

        return debts
            .filter(d => d.remindersEnabled && d.dueDate && d.balance > 0)
            .map(d => {
                const dueDay = d.dueDate!;
                let daysLeft = dueDay - currentDay;
                
                // If the due day has passed this month, calculate for next month
                if (daysLeft < 0) {
                    daysLeft = (daysInMonth - currentDay) + dueDay;
                }
                
                return { ...d, daysLeft };
            })
            .filter(d => d.daysLeft <= 7) // Only show reminders for payments due within 7 days
            .sort((a, b) => a.daysLeft - b.daysLeft);
    }, [debts]);

    if (reminders.length === 0) return null;

    return (
        <div className="bg-white p-6 rounded-3xl shadow-sm border-2 border-mango-vibrant/30 animate-fade-in relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
            </div>
            <h3 className="text-mango-orange text-[10px] font-black uppercase tracking-widest mb-4 flex items-center">
                <span className="mr-2">🔔</span> {t('debt_payment_due_soon')}
            </h3>
            <div className="space-y-3">
                {reminders.map(r => (
                    <div key={r.id} className="flex justify-between items-center bg-mango-light p-3 rounded-2xl border border-mango-divider">
                        <div>
                            <p className="font-bold text-mango-dark text-sm">{r.name}</p>
                            <p className="text-[10px] font-black text-mango-slate uppercase">
                                {r.daysLeft === 0 ? t('debt_due_today', { name: '' }).trim() : t('debt_due_in_days', { name: '', days: r.daysLeft.toString() }).trim()}
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="font-black text-mango-orange text-sm">{formatAmount(r.minPayment)}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const GoalsSummaryWidget: React.FC<{ goals: Goal[] }> = ({ goals }) => {
    const { t } = useLanguage();
    const { formatAmount } = useDisplay();
    const activeGoals = goals.filter(g => g.status === 'active');
    
    const totalSaved = goals.reduce((sum, g) => sum + g.currentAmount, 0);
    const totalTarget = goals.reduce((sum, g) => sum + g.targetAmount, 0);
    const overallProgress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

    return (
        <div className="space-y-4 animate-fade-in">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-mango-divider text-center">
                <h3 className="text-mango-slate text-[10px] font-black uppercase tracking-widest mb-1">{t('goals_my_goals')}</h3>
                <div className="text-3xl font-black text-mango-vibrant mb-2">
                    {formatAmount(totalSaved)} / {formatAmount(totalTarget)}
                </div>
                <div className="w-full bg-mango-light rounded-full h-4 mb-2 border border-mango-divider overflow-hidden">
                    <div className="bg-mango-vibrant h-full rounded-full transition-all duration-1000 shadow-[0_0_8px_rgba(255,191,0,0.3)]" style={{ width: `${Math.min(overallProgress, 100)}%` }}></div>
                </div>
                <p className="text-[10px] text-mango-slate font-bold uppercase tracking-wider">{overallProgress.toFixed(1)}% de la cosecha total</p>
            </div>

            <div className="grid grid-cols-1 gap-3">
                {activeGoals.slice(0, 3).map(goal => (
                    <div key={goal.id} className="bg-white p-4 rounded-2xl shadow-sm border border-mango-divider flex items-center space-x-4">
                        <div className={`${iconBgColors[goal.icon]} p-2 rounded-xl text-white shadow-md`}>
                            {React.cloneElement(GoalIcons[goal.icon] as React.ReactElement<any>, { className: "w-6 h-6" })}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-baseline mb-1">
                                <h4 className="font-bold text-mango-dark truncate leading-tight">{goal.name}</h4>
                                <span className="text-xs font-black text-mango-vibrant">{( (goal.currentAmount / goal.targetAmount) * 100).toFixed(0)}%</span>
                            </div>
                            <div className="w-full bg-mango-light rounded-full h-2 border border-mango-divider overflow-hidden">
                                <div className="bg-mango-vibrant h-full rounded-full" style={{ width: `${Math.min((goal.currentAmount / goal.targetAmount) * 100, 100)}%` }}></div>
                            </div>
                        </div>
                    </div>
                ))}
                {activeGoals.length === 0 && <p className="text-center text-mango-slate py-8 font-bold italic bg-white rounded-3xl border border-dashed border-mango-divider">{t('goals_empty_title')}</p>}
            </div>
        </div>
    );
};

const DebtSummaryWidget: React.FC<{ debts: Debt[] }> = ({ debts }) => {
    const { t } = useLanguage();
    const { formatAmount } = useDisplay();
    const totalDebt = debts.reduce((sum, d) => sum + d.balance, 0);
    
    const chartData = useMemo(() => {
        return debts.map(d => ({ name: d.name, value: d.balance }));
    }, [debts]);

    return (
        <div className="space-y-4 animate-fade-in">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-mango-divider text-center">
                <h3 className="text-mango-slate text-[10px] font-black uppercase tracking-widest mb-1">{t('nav_debt')}</h3>
                <div className="text-3xl font-black text-red-500 mb-2">
                    {formatAmount(totalDebt)}
                </div>
                <p className="text-[10px] text-mango-slate font-bold uppercase tracking-wider">{debts.length} {t('debt_my_debts').toLowerCase()}</p>
            </div>

            <div className="bg-white p-4 rounded-3xl shadow-sm border border-mango-divider">
                <h4 className="text-[10px] font-black text-mango-slate mb-4 text-center uppercase tracking-widest">{t('debt_remaining_balance')}</h4>
                <div className="h-48">
                    {debts.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={chartData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={40}
                                    outerRadius={70}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {chartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={DEBT_COLORS[index % DEBT_COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.1)' }} formatter={(val: number) => formatAmount(val)} />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-full flex items-center justify-center text-mango-slate font-bold italic">
                            {t('debt_no_debts')}
                        </div>
                    )}
                </div>
                <div className="grid grid-cols-2 gap-2 mt-2 px-2">
                    {debts.slice(0, 4).map((d, i) => (
                        <div key={d.id} className="flex items-center space-x-2">
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: DEBT_COLORS[i % DEBT_COLORS.length] }}></div>
                            <span className="text-[10px] font-bold text-mango-dark truncate">{d.name}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const HomePage: React.FC<HomePageProps> = ({
  income,
  planned,
  spent,
  remainingToBudget,
  categories,
  onSmartAddTransaction,
  categoryNames,
  currentMonth,
  budgets,
  incomeSources,
  goals,
  debts,
}) => {
  const { t } = useLanguage();
  const { formatAmount } = useDisplay();
  const [dashboardView, setDashboardView] = useState<'expenses' | 'goals' | 'debt'>('expenses');

  const recentTransactions = useMemo(() => {
    return categories
        .flatMap(cat => cat.transactions.map(t => ({ ...t, categoryName: cat.name })))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 5);
  }, [categories]);

  const viewOptions = [
    { id: 'expenses', label: t('nav_budget'), icon: '💸' },
    { id: 'goals', label: t('nav_goals'), icon: '🎯' },
    { id: 'debt', label: t('nav_debt'), icon: '💳' },
  ] as const;

  return (
    <div className="space-y-6">
      <BudgetSummary
        income={income}
        planned={planned}
        spent={spent}
        remainingToBudget={remainingToBudget}
        currentMonth={currentMonth}
      />

      <PaymentRemindersWidget debts={debts} />
      
      {/* Dashboard View Selector */}
      <div className="bg-mango-divider/30 p-1.5 rounded-2xl flex items-center">
          {viewOptions.map(option => (
              <button
                key={option.id}
                onClick={() => setDashboardView(option.id)}
                className={`flex-1 flex items-center justify-center space-x-2 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all duration-300 ${
                    dashboardView === option.id 
                    ? 'bg-mango-vibrant text-white shadow-lg shadow-mango-vibrant/20' 
                    : 'text-mango-slate hover:text-mango-dark'
                }`}
              >
                  <span>{option.icon}</span>
                  <span className="hidden xs:inline">{option.label}</span>
              </button>
          ))}
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-mango-divider">
        <h2 className="text-xs font-black text-mango-slate uppercase tracking-widest mb-4 ml-1">{t('home_quick_add')}</h2>
        <SmartAddTransaction
          onTransactionParsed={onSmartAddTransaction}
          categoryNames={categoryNames}
          incomeSources={incomeSources}
        />
      </div>

      {dashboardView === 'expenses' && (
          <>
            <FinancialCoach budgets={budgets} currentMonth={currentMonth} />
            <MonthlyTrendChart budgets={budgets} currentMonth={currentMonth} />
            <SpendingTrendChart categories={categories} totalPlanned={planned} currentMonth={currentMonth} />
            <SpendingChart categories={categories} />
          </>
      )}

      {dashboardView === 'goals' && (
          <GoalsSummaryWidget goals={goals} />
      )}

      {dashboardView === 'debt' && (
          <DebtSummaryWidget debts={debts} />
      )}
      
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-mango-divider">
        <h2 className="text-xs font-black text-mango-slate uppercase tracking-widest mb-4 ml-1">{t('home_recent_transactions')}</h2>
        {recentTransactions.length > 0 ? (
          <ul className="space-y-4">
            {recentTransactions.map(t => (
              <li key={t.id} className="flex justify-between items-center text-sm p-3 bg-mango-light rounded-2xl border border-mango-divider group transition-colors hover:border-mango-vibrant/30">
                  <div className="flex items-center space-x-3">
                      <div className="flex-shrink-0 h-10 w-10 rounded-xl bg-white border border-mango-divider shadow-sm flex items-center justify-center text-xl group-hover:scale-110 transition-transform">{getCategoryIcon(t.categoryName)}</div>
                      <div>
                          <p className="text-mango-dark font-bold truncate max-w-[120px]">{t.description}</p>
                          <p className="text-[10px] font-black text-mango-slate uppercase tracking-widest">{t.categoryName}</p>
                      </div>
                  </div>
                  <div className="text-right">
                      <p className="font-black text-mango-dark">{formatAmount(t.amount)}</p>
                      <p className="text-[10px] font-black text-mango-slate uppercase tracking-tighter">{new Date(t.date).toLocaleDateString()}</p>
                  </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-mango-slate font-bold text-center py-6 italic bg-mango-light rounded-3xl border border-dashed border-mango-divider">{t('home_no_transactions')}</p>
        )}
      </div>
    </div>
  );
};

export default HomePage;
