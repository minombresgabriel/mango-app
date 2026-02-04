
import React, { useState, useEffect, useMemo } from 'react';
import { Goal, GoalIcon } from '../types';
import { GoalIcons, iconBgColors } from './GoalIcons';
import { useLanguage } from '../contexts/LanguageContext';
import { useDisplay } from '../contexts/DisplayContext';

interface GoalFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { id?: string, name: string, targetAmount: number, targetDate: string, icon: GoalIcon }) => void;
  goalToEdit: Goal | null;
}

const IconPicker: React.FC<{ selectedIcon: GoalIcon; onSelect: (icon: GoalIcon) => void }> = ({ selectedIcon, onSelect }) => {
    const { t } = useLanguage();
    return (
        <div>
            <label className="block text-xs font-black text-mango-slate uppercase tracking-widest mb-3 ml-1">{t('icon')}</label>
            <div className="grid grid-cols-7 gap-2">
                {(Object.keys(GoalIcons) as GoalIcon[]).map(iconName => (
                    <button
                        type="button"
                        key={iconName}
                        onClick={() => onSelect(iconName)}
                        className={`p-2 rounded-xl ${iconBgColors[iconName]} ${selectedIcon === iconName ? 'ring-4 ring-mango-vibrant/40 scale-110 shadow-lg' : 'opacity-60 hover:opacity-100'} transition-all flex justify-center items-center`}
                        aria-label={`${t('select_icon')} ${iconName}`}
                    >
                        {/* Scale down the icons a bit for the picker */}
                        <div className="scale-75">
                            {GoalIcons[iconName]}
                        </div>
                    </button>
                ))}
            </div>
        </div>
    );
};

const GoalFormModal: React.FC<GoalFormModalProps> = ({ isOpen, onClose, onSave, goalToEdit }) => {
    const [name, setName] = useState('');
    const [targetAmount, setTargetAmount] = useState('');
    const [targetDate, setTargetDate] = useState('');
    const [icon, setIcon] = useState<GoalIcon>('General');
    const { t } = useLanguage();
    const { formatAmount } = useDisplay();

    useEffect(() => {
        if (goalToEdit) {
            setName(goalToEdit.name);
            setTargetAmount(goalToEdit.targetAmount.toString());
            setTargetDate(goalToEdit.targetDate.split('T')[0]);
            setIcon(goalToEdit.icon);
        } else {
            setName('');
            setTargetAmount('');
            setTargetDate('');
            setIcon('General');
        }
    }, [goalToEdit, isOpen]);

    const monthlyContribution = useMemo(() => {
        const amount = parseFloat(targetAmount);
        const currentDate = new Date();
        const endDate = new Date(targetDate);
        if (isNaN(amount) || !targetDate || endDate <= currentDate) {
            return null;
        }

        const currentSaved = goalToEdit?.currentAmount || 0;
        const amountNeeded = amount - currentSaved;
        if (amountNeeded <= 0) return 0;
        
        const monthsRemaining = (endDate.getFullYear() - currentDate.getFullYear()) * 12 + (endDate.getMonth() - currentDate.getMonth());

        return monthsRemaining > 0 ? amountNeeded / monthsRemaining : amountNeeded;

    }, [targetAmount, targetDate, goalToEdit]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const amount = parseFloat(targetAmount);
        if (name && !isNaN(amount) && amount > 0 && targetDate && icon) {
            onSave({ id: goalToEdit?.id, name, targetAmount: amount, targetDate, icon });
            onClose();
        }
    };
    
    if (!isOpen) return null;

    const todayString = new Date().toISOString().split('T')[0];
    const inputClasses = "mt-1 block w-full px-4 py-3 bg-mango-light border border-mango-divider text-mango-dark rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-mango-vibrant font-bold text-sm transition-all";

    return (
        <div className="fixed inset-0 bg-mango-dark/60 backdrop-blur-sm flex justify-center items-end sm:items-center z-50 p-0 sm:p-4" onClick={onClose}>
            <div className="bg-white rounded-t-3xl sm:rounded-3xl p-6 w-full max-w-lg shadow-2xl animate-fade-in border-t sm:border border-mango-divider" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-mango-dark">{goalToEdit ? t('edit_goal_title') : t('create_goal_title')}</h2>
                    <button onClick={onClose} className="p-2 text-mango-slate hover:text-mango-dark transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <IconPicker selectedIcon={icon} onSelect={setIcon} />
                    <div>
                        <label htmlFor="goal-name" className="block text-xs font-black text-mango-slate uppercase tracking-widest mb-2 ml-1">{t('goal_name')}</label>
                        <input type="text" id="goal-name" value={name} onChange={e => setName(e.target.value)} placeholder={t('goal_name_placeholder')} required className={inputClasses} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="goal-amount" className="block text-xs font-black text-mango-slate uppercase tracking-widest mb-2 ml-1">{t('target_amount')}</label>
                            <input type="number" id="goal-amount" value={targetAmount} onChange={e => setTargetAmount(e.target.value)} placeholder="1000" required className={inputClasses} />
                        </div>
                        <div>
                            <label htmlFor="goal-date" className="block text-xs font-black text-mango-slate uppercase tracking-widest mb-2 ml-1">{t('target_date')}</label>
                            <input type="date" id="goal-date" value={targetDate} onChange={e => setTargetDate(e.target.value)} min={todayString} required className={inputClasses} />
                        </div>
                    </div>

                    {monthlyContribution !== null && (
                         <div className="p-4 bg-mango-vibrant/5 border-2 border-mango-vibrant/10 rounded-2xl text-center">
                            <p className="text-sm font-bold text-mango-dark leading-relaxed">
                                {t('monthly_contribution_recommendation', { amount: formatAmount(monthlyContribution) })}
                            </p>
                        </div>
                    )}

                    <div className="flex justify-end space-x-3 pt-2">
                        <button type="button" onClick={onClose} className="flex-1 px-4 py-4 bg-white border-2 border-mango-divider text-mango-slate font-black rounded-2xl hover:bg-mango-light transition-all uppercase tracking-widest text-xs">{t('cancel')}</button>
                        <button type="submit" className="flex-[2] px-4 py-4 bg-mango-vibrant text-white font-black rounded-2xl hover:bg-mango-orange shadow-lg shadow-mango-vibrant/20 transition-all uppercase tracking-widest text-sm">{t('save_goal')}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default GoalFormModal;
