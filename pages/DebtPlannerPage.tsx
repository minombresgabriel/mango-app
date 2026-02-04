
import React, { useState, useMemo, useEffect } from 'react';
import { Debt, DebtPayment } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useDisplay } from '../contexts/DisplayContext';

type Strategy = 'snowball' | 'avalanche';

interface PayoffPlan {
    schedule: { month: number; totalBalance: number; }[];
    totalInterest: number;
    months: number;
}

interface DebtPlannerPageProps {
    debts: Debt[];
    onAddDebt: (debt: Omit<Debt, 'id' | 'paymentHistory'>) => void;
    onDeleteDebt: (id: string) => void;
    onUnlockAchievement: (id: string) => void;
}

// --- Calculation Logic ---
const calculatePayoffPlan = (debts: Debt[], extraPayment: number, strategy: Strategy): PayoffPlan | null => {
    let workingDebts = JSON.parse(JSON.stringify(debts.filter(d => d.balance > 0 && d.apr >= 0 && d.minPayment > 0)));
    if (workingDebts.length === 0) return null;

    let months = 0;
    let totalInterest = 0;
    const schedule: { month: number; totalBalance: number; }[] = [{ month: 0, totalBalance: workingDebts.reduce((sum, d) => sum + d.balance, 0)}];
    const initialMinPayments = workingDebts.reduce((sum, d) => sum + d.minPayment, 0);

    while (workingDebts.length > 0) {
        months++;
        if (months > 600) break; // Safety break for 50 years

        // 1. Add interest for the month
        let monthlyInterest = 0;
        workingDebts.forEach(debt => {
            const interest = debt.balance * (debt.apr / 100 / 12);
            debt.balance += interest;
            monthlyInterest += interest;
        });
        totalInterest += monthlyInterest;
        
        // 2. Determine available payment pool
        const paidOffDebtsMinPayments = debts.reduce((sum, originalDebt) => {
            const isStillActive = workingDebts.some(d => d.id === originalDebt.id);
            return isStillActive ? sum : sum + originalDebt.minPayment;
        }, 0);

        let paymentPool = extraPayment + initialMinPayments - paidOffDebtsMinPayments;
        
        // 3. Sort debts for payment order
        if (strategy === 'avalanche') {
            workingDebts.sort((a, b) => b.apr - a.apr);
        } else { // snowball
            workingDebts.sort((a, b) => a.balance - b.balance);
        }
        
        // 4. Make payments
        const targetDebt = workingDebts[0];
        let paymentsThisMonth = 0;

        // Pay minimums on non-targets first
        for (let i = 1; i < workingDebts.length; i++) {
            const debt = workingDebts[i];
            const payment = Math.min(debt.minPayment, debt.balance);
            debt.balance -= payment;
            paymentsThisMonth += payment;
        }

        // Pay everything else on the target
        const targetPayment = paymentPool - paymentsThisMonth;
        targetDebt.balance -= Math.min(targetPayment, targetDebt.balance);
        
        // 5. Record schedule and filter out paid debts
        workingDebts = workingDebts.filter(d => d.balance > 0.01);
        schedule.push({
            month: months,
            totalBalance: workingDebts.reduce((sum, d) => sum + d.balance, 0),
        });
    }
    
    return { schedule, totalInterest, months };
};


// --- UI Components ---
const PayoffPlanResults: React.FC<{ plan: PayoffPlan }> = ({ plan }) => {
    const { t } = useLanguage();
    const { formatAmount } = useDisplay();
    const years = Math.floor(plan.months / 12);
    const months = plan.months % 12;
    const { theme } = useTheme();
    const [primaryColor, setPrimaryColor] = useState('#FFBF00');

    useEffect(() => {
        const color = getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim();
        setPrimaryColor(color);
    }, [theme]);


    return (
        <div className="bg-white p-6 rounded-3xl shadow-sm mt-8 animate-fade-in border border-mango-divider">
            <h2 className="text-xl font-bold text-mango-dark mb-4">{t('debt_your_plan')}</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center mb-6">
                <div className="bg-mango-light p-4 rounded-2xl">
                    <p className="text-[10px] font-black text-mango-slate uppercase tracking-wider mb-1">{t('debt_free_in')}</p>
                    <p className="text-2xl font-black text-mango-vibrant">
                        {years > 0 && `${years}y `}{months}m
                    </p>
                </div>
                <div className="bg-mango-light p-4 rounded-2xl">
                    <p className="text-[10px] font-black text-mango-slate uppercase tracking-wider mb-1">{t('debt_total_interest')}</p>
                    <p className="text-2xl font-black text-mango-vibrant">
                        {formatAmount(plan.totalInterest)}
                    </p>
                </div>
                 <div className="bg-mango-light p-4 rounded-2xl">
                    <p className="text-[10px] font-black text-mango-slate uppercase tracking-wider mb-1">{t('debt_payoff_date')}</p>
                    <p className="text-2xl font-black text-mango-vibrant">
                        {new Date(new Date().setMonth(new Date().getMonth() + plan.months)).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
                    </p>
                </div>
            </div>
            <div style={{ width: '100%', height: 300 }}>
                 <ResponsiveContainer>
                    <LineChart data={plan.schedule} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E1E8ED" />
                        <XAxis dataKey="month" tick={{fill: '#5A6D7C', fontSize: 10}} label={{ value: t('debt_months'), position: 'insideBottom', offset: -5, fill: '#5A6D7C', fontSize: 10 }} />
                        <YAxis tick={{fill: '#5A6D7C', fontSize: 10}} tickFormatter={(val) => `${(val/1000).toFixed(0)}k`}/>
                        <Tooltip contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.1)' }} formatter={(value: number) => `${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`} />
                        <Legend wrapperStyle={{fontSize: 10, fontWeight: 'bold'}} />
                        <Line type="monotone" name={t('debt_remaining_balance')} dataKey="totalBalance" stroke={primaryColor} strokeWidth={4} dot={false} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

const DebtDetailModal: React.FC<{ debt: Debt; onClose: () => void; onDelete: () => void }> = ({ debt, onClose, onDelete }) => {
    const { t } = useLanguage();
    const { formatAmount } = useDisplay();
    
    const monthlyInterest = (debt.balance * (debt.apr / 100 / 12));
    
    return (
        <div className="fixed inset-0 bg-mango-dark/60 backdrop-blur-sm flex justify-center items-center z-50 p-4" onClick={onClose}>
            <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl animate-fade-in border border-mango-divider" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-mango-dark">{debt.name}</h2>
                        <div className="flex items-center space-x-2 mt-1">
                            <span className="bg-red-50 text-red-500 px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider">Deuda</span>
                            {debt.dueDate && <span className="text-xs text-mango-slate font-medium">{t('debt_due_day')}: {debt.dueDate}</span>}
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 text-mango-slate hover:text-mango-dark hover:bg-mango-light rounded-full transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-mango-light p-4 rounded-2xl border border-mango-divider">
                        <p className="text-[10px] uppercase font-black text-mango-slate mb-1">{t('debt_remaining_balance')}</p>
                        <p className="text-2xl font-black text-mango-dark">{formatAmount(debt.balance)}</p>
                    </div>
                    <div className="bg-mango-light p-4 rounded-2xl border border-mango-divider">
                        <p className="text-[10px] uppercase font-black text-mango-slate mb-1">{t('debt_apr')}</p>
                        <p className="text-2xl font-black text-mango-dark">{debt.apr}%</p>
                    </div>
                    <div className="bg-mango-light p-4 rounded-2xl border border-mango-divider">
                        <p className="text-[10px] uppercase font-black text-mango-slate mb-1">{t('debt_min_payment')}</p>
                        <p className="text-xl font-black text-mango-dark">{formatAmount(debt.minPayment)}</p>
                    </div>
                    <div className="bg-mango-light p-4 rounded-2xl border border-mango-divider">
                        <p className="text-[10px] uppercase font-black text-mango-slate mb-1">{t('debt_interest_accrued')}/Mo</p>
                        <p className="text-xl font-black text-red-500">~{formatAmount(monthlyInterest)}</p>
                    </div>
                </div>

                <div className="bg-mango-vibrant/5 p-4 rounded-2xl border border-mango-vibrant/20 mb-6 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-black text-mango-dark uppercase tracking-wider">{t('debt_reminders')}</p>
                        <p className="text-[10px] text-mango-slate">{debt.remindersEnabled ? 'Activados' : 'Desactivados'}</p>
                    </div>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${debt.remindersEnabled ? 'bg-mango-vibrant text-white' : 'bg-mango-divider text-mango-slate'}`}>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                    </div>
                </div>

                <div className="mb-8">
                    <h3 className="text-xs font-black text-mango-dark uppercase tracking-widest mb-3">{t('debt_payment_history')}</h3>
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                        {debt.paymentHistory.length > 0 ? (
                            debt.paymentHistory.map(p => (
                                <div key={p.id} className="flex justify-between items-center p-3 bg-mango-light rounded-2xl border-l-4 border-mango-leaf">
                                    <div>
                                        <p className="text-sm font-bold text-mango-dark">{p.description}</p>
                                        <p className="text-[10px] text-mango-slate font-black">{new Date(p.date).toLocaleDateString()}</p>
                                    </div>
                                    <p className="font-black text-mango-leaf">-{formatAmount(p.amount)}</p>
                                </div>
                            ))
                        ) : (
                            <p className="text-center py-6 text-xs text-mango-slate font-bold italic bg-mango-light rounded-2xl border border-dashed border-mango-divider">No hay pagos registrados aún.</p>
                        )}
                    </div>
                </div>

                <button 
                    onClick={() => { if(window.confirm(t('delete_category_confirm', { categoryName: debt.name }))) onDelete(); }}
                    className="w-full py-4 text-red-500 font-black hover:bg-red-50 rounded-2xl transition-colors flex items-center justify-center space-x-2 border-2 border-red-100 uppercase tracking-widest text-xs"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    <span>Eliminar Deuda</span>
                </button>
            </div>
        </div>
    );
};


const DebtPlannerPage: React.FC<DebtPlannerPageProps> = ({ debts, onAddDebt, onDeleteDebt, onUnlockAchievement }) => {
    const [extraPayment, setExtraPayment] = useState('100');
    const [strategy, setStrategy] = useState<Strategy>('snowball');
    const [plan, setPlan] = useState<PayoffPlan | null>(null);
    const [selectedDebt, setSelectedDebt] = useState<Debt | null>(null);
    const { t } = useLanguage();
    const { formatAmount } = useDisplay();

    // Form state
    const [name, setName] = useState('');
    const [balance, setBalance] = useState('');
    const [apr, setApr] = useState('');
    const [minPayment, setMinPayment] = useState('');
    const [dueDay, setDueDay] = useState('');
    const [reminders, setReminders] = useState(true);

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const numBalance = parseFloat(balance);
        const numApr = parseFloat(apr);
        const numMinPayment = parseFloat(minPayment);
        const numDueDay = parseInt(dueDay);

        if (name.trim() && !isNaN(numBalance) && !isNaN(numApr) && !isNaN(numMinPayment)) {
            onAddDebt({
                name: name.trim(),
                balance: numBalance,
                apr: numApr,
                minPayment: numMinPayment,
                dueDate: !isNaN(numDueDay) ? numDueDay : undefined,
                remindersEnabled: reminders,
            });
            setName(''); setBalance(''); setApr(''); setMinPayment(''); setDueDay(''); setReminders(true);
            setPlan(null);
        }
    };

    const handleGeneratePlan = () => {
        const numExtraPayment = parseFloat(extraPayment) || 0;
        const result = calculatePayoffPlan(debts, numExtraPayment, strategy);
        setPlan(result);
        if (result) {
          onUnlockAchievement('debt-plan');
        }
    };
    
    const inputClasses = "block w-full px-4 py-3 bg-mango-light border border-mango-divider text-mango-dark rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-mango-vibrant font-bold text-sm placeholder:text-mango-slate/40 transition-all";

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-mango-divider">
                <h2 className="text-2xl font-bold text-mango-dark mb-6">{t('debt_add_debt')}</h2>
                <form onSubmit={handleFormSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-black text-mango-slate uppercase tracking-widest mb-2 ml-1">{t('debt_name')}</label>
                            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder={t('debt_name_placeholder')} required className={inputClasses} />
                        </div>
                         <div>
                            <label className="block text-xs font-black text-mango-slate uppercase tracking-widest mb-2 ml-1">{t('debt_due_day')} (1-31)</label>
                            <input type="number" min="1" max="31" value={dueDay} onChange={e => setDueDay(e.target.value)} placeholder="ej. 15" className={inputClasses} />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs font-black text-mango-slate uppercase tracking-widest mb-2 ml-1">{t('debt_balance')}</label>
                            <input type="number" step="0.01" value={balance} onChange={e => setBalance(e.target.value)} placeholder="5000" required className={inputClasses} />
                        </div>
                        <div>
                            <label className="block text-xs font-black text-mango-slate uppercase tracking-widest mb-2 ml-1">{t('debt_apr')}</label>
                            <input type="number" step="0.01" value={apr} onChange={e => setApr(e.target.value)} placeholder="19.99" required className={inputClasses} />
                        </div>
                        <div>
                            <label className="block text-xs font-black text-mango-slate uppercase tracking-widest mb-2 ml-1">{t('debt_min_payment')}</label>
                            <input type="number" step="0.01" value={minPayment} onChange={e => setMinPayment(e.target.value)} placeholder="100" required className={inputClasses} />
                        </div>
                    </div>

                    <div className="flex items-center space-x-3 p-1">
                        <button
                            type="button"
                            onClick={() => setReminders(!reminders)}
                            className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${reminders ? 'bg-mango-vibrant' : 'bg-mango-divider'}`}
                        >
                            <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${reminders ? 'translate-x-5' : 'translate-x-0'}`} />
                        </button>
                        <div>
                            <p className="text-xs font-black text-mango-dark uppercase tracking-wider">{t('debt_reminders')}</p>
                            <p className="text-[10px] text-mango-slate">{t('debt_reminders_desc')}</p>
                        </div>
                    </div>

                    <button type="submit" className="w-full px-4 py-4 bg-mango-vibrant text-white font-black rounded-2xl hover:bg-mango-orange transition-all shadow-lg shadow-mango-vibrant/20 active:scale-[0.98] uppercase tracking-widest">{t('debt_add_button')}</button>
                </form>
            </div>
            
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-mango-divider">
                <h2 className="text-2xl font-bold text-mango-dark mb-6">{t('debt_my_debts')}</h2>
                <div className="grid grid-cols-1 gap-4">
                {debts.length > 0 ? debts.map(debt => (
                    <div 
                        key={debt.id} 
                        onClick={() => setSelectedDebt(debt)}
                        className="bg-mango-light p-5 rounded-3xl flex justify-between items-center border border-mango-divider hover:border-mango-vibrant hover:bg-white transition-all cursor-pointer shadow-sm group"
                    >
                        <div className="flex-1 min-w-0">
                            <p className="font-bold text-mango-dark text-lg group-hover:text-mango-vibrant transition-colors truncate">{debt.name}</p>
                            <div className="flex items-center space-x-3 mt-1 text-xs">
                                <span className="text-mango-slate font-black">{formatAmount(debt.balance)} restante</span>
                                {debt.dueDate && <span className="text-mango-orange bg-mango-vibrant/10 px-2 py-0.5 rounded-lg text-[10px] font-black uppercase">Vence día {debt.dueDate}</span>}
                            </div>
                        </div>
                        <div className="text-right flex items-center space-x-4">
                            {debt.remindersEnabled && (
                                <div className="text-mango-vibrant animate-pulse" title="Reminders active">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                                </div>
                            )}
                            <div className="hidden sm:block">
                                <p className="text-[10px] font-black text-mango-slate uppercase tracking-wider">Interés</p>
                                <p className="font-black text-mango-dark">{debt.apr}%</p>
                            </div>
                            <div className="text-mango-divider group-hover:text-mango-vibrant transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7" /></svg>
                            </div>
                        </div>
                    </div>
                )) : <p className="text-center text-mango-slate py-10 font-bold italic">{t('debt_no_debts')}</p>}
                </div>
            </div>

            {debts.length > 0 && (
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-mango-divider">
                    <div className="flex items-center space-x-3 mb-6">
                        <div className="w-10 h-10 rounded-2xl bg-mango-orange/10 flex items-center justify-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-mango-orange" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                        </div>
                        <h2 className="text-2xl font-bold text-mango-dark">{t('debt_create_plan')}</h2>
                    </div>
                    <div className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-black text-mango-slate uppercase tracking-widest mb-2 ml-1">{t('debt_strategy')}</label>
                                <select value={strategy} onChange={e => setStrategy(e.target.value as Strategy)} className="block w-full px-4 py-3 bg-mango-light border border-mango-divider text-mango-dark rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-mango-vibrant font-bold text-sm">
                                    <option value="snowball">{t('debt_snowball')}</option>
                                    <option value="avalanche">{t('debt_avalanche')}</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-black text-mango-slate uppercase tracking-widest mb-2 ml-1">{t('debt_extra_payment')}</label>
                                <input type="number" value={extraPayment} onChange={e => setExtraPayment(e.target.value)} placeholder="100" className={inputClasses} />
                            </div>
                        </div>
                        <button onClick={handleGeneratePlan} className="w-full px-4 py-4 bg-mango-orange text-white font-black rounded-2xl hover:bg-mango-orange/90 transition-all shadow-lg shadow-mango-orange/20 uppercase tracking-widest">{t('debt_generate_plan')}</button>
                    </div>
                </div>
            )}
            
            {plan && <PayoffPlanResults plan={plan} />}
            
            {selectedDebt && (
                <DebtDetailModal 
                    debt={selectedDebt} 
                    onClose={() => setSelectedDebt(null)} 
                    onDelete={() => { onDeleteDebt(selectedDebt.id); setSelectedDebt(null); setPlan(null); }}
                />
            )}
        </div>
    );
};

export default DebtPlannerPage;
