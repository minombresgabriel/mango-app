
import React, { useState, useMemo } from 'react';
import { Goal } from '../types';
import { GoalIcons, iconBgColors } from './GoalIcons';
import AddGoalContributionModal from './AddGoalContributionModal';
import { useLanguage } from '../contexts/LanguageContext';
import { useDisplay } from '../contexts/DisplayContext';

interface GoalCardProps {
    goal: Goal;
    onAddContribution: (goalId: string, amount: number) => void;
    onUpdate: (goalId: string, data: any) => void;
    onDelete: (goalId: string) => void;
    onMarkComplete: (goalId: string) => void;
}

const GoalCard: React.FC<GoalCardProps> = ({ goal, onAddContribution, onUpdate, onDelete, onMarkComplete }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [isContributionModalOpen, setIsContributionModalOpen] = useState(false);
    const [isExploding, setIsExploding] = useState(false);
    const { t } = useLanguage();
    const { formatAmount } = useDisplay();
    
    const progress = useMemo(() => {
        return goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
    }, [goal.currentAmount, goal.targetAmount]);

    const handleMarkComplete = () => {
        if (goal.status === 'active') {
            setIsExploding(true);
            onMarkComplete(goal.id);
        }
    };
    
    const isCompleted = goal.status === 'completed';

    const renderPacingIndicator = () => {
        if (isCompleted) return <span className="text-[10px] font-black uppercase tracking-widest text-mango-leaf">{t('goal_completed')}</span>;

        const now = new Date();
        const target = new Date(goal.targetDate);
        if (now > target) return <span className="text-[10px] font-black uppercase tracking-widest text-red-500">{t('goal_past_due')}</span>;
        
        const start = new Date(); 
        const totalDuration = target.getTime() - start.getTime();
        const elapsedDuration = now.getTime() - start.getTime();

        if (totalDuration <= 0) return null;

        const expectedProgress = (elapsedDuration / totalDuration) * 100;
        const actualProgress = progress;

        if (actualProgress >= expectedProgress) {
            return <span className="text-[10px] font-black uppercase tracking-widest text-mango-leaf">{t('goal_on_track')}</span>;
        } else if (actualProgress < expectedProgress - 10) {
            return <span className="text-[10px] font-black uppercase tracking-widest text-mango-orange">{t('goal_needs_attention')}</span>;
        } else {
            return <span className="text-[10px] font-black uppercase tracking-widest text-mango-vibrant">{t('goal_keep_it_up')}</span>;
        }
    }


    return (
        <div className={`bg-white rounded-3xl shadow-sm border border-mango-divider transition-all duration-300 ${isCompleted ? 'opacity-80' : ''} animate-fade-in`}>
            {isExploding }
            <div className="p-5 flex items-start gap-5 cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
                <div className={`flex-shrink-0 w-16 h-16 rounded-2xl ${iconBgColors[goal.icon]} flex items-center justify-center shadow-lg shadow-black/10`}>
                    {GoalIcons[goal.icon]}
                </div>
                <div className="flex-grow min-w-0">
                    <div className="flex justify-between items-baseline mb-1">
                        <h3 className="font-bold text-lg text-mango-dark truncate leading-tight">{goal.name}</h3>
                        <span className="text-sm font-black text-mango-vibrant">{progress.toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-mango-light rounded-full h-3 mb-2 border border-mango-divider overflow-hidden">
                        <div className={`bg-mango-vibrant h-full rounded-full transition-all duration-1000 shadow-[0_0_8px_rgba(255,191,0,0.3)]`} style={{ width: `${Math.min(progress, 100)}%` }}></div>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black text-mango-slate uppercase tracking-wider">{formatAmount(goal.currentAmount)} de {formatAmount(goal.targetAmount)}</span>
                        {renderPacingIndicator()}
                    </div>
                </div>
            </div>

            {isExpanded && (
                <div className="border-t border-mango-divider p-5 bg-mango-light/30 rounded-b-3xl animate-fade-in">
                    <h4 className="text-[10px] font-black text-mango-slate uppercase tracking-[0.2em] mb-3 ml-1">{t('contribution_history')}</h4>
                    <ul className="space-y-2 max-h-32 overflow-y-auto pr-2 mb-5">
                        {goal.contributions.length > 0 ? (
                            goal.contributions
                                .slice()
                                .sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                                .map(c => (
                                    <li key={c.id} className="flex justify-between items-center text-xs p-3 rounded-2xl bg-white border border-mango-divider">
                                        <span className="text-mango-slate font-bold">{new Date(c.date).toLocaleDateString()}</span>
                                        <span className="font-black text-mango-dark">+ {formatAmount(c.amount)}</span>
                                    </li>
                                ))
                        ) : <p className="text-xs text-mango-slate font-bold text-center py-4 italic">{t('no_contributions_yet')}</p>}
                    </ul>
                    <div className="flex items-center justify-end space-x-2">
                         {!isCompleted && <button onClick={(e) => { e.stopPropagation(); onUpdate(goal.id, goal); }} className="px-4 py-2 text-[10px] bg-white border-2 border-mango-divider text-mango-slate font-black rounded-xl hover:bg-mango-light transition-all uppercase tracking-widest">{t('edit')}</button>}
                         <button onClick={(e) => { e.stopPropagation(); if(window.confirm(t('delete_goal_confirm'))) onDelete(goal.id); }} className="px-4 py-2 text-[10px] bg-red-50 text-red-500 font-black rounded-xl hover:bg-red-100 transition-all uppercase tracking-widest">{t('delete')}</button>
                         {!isCompleted && <button onClick={(e) => { e.stopPropagation(); handleMarkComplete(); }} className="px-4 py-2 text-[10px] bg-mango-vibrant/10 text-mango-orange font-black rounded-xl hover:bg-mango-vibrant/20 transition-all uppercase tracking-widest">{t('complete')}</button>}
                         {!isCompleted && <button onClick={(e) => { e.stopPropagation(); setIsContributionModalOpen(true); }} className="px-4 py-2 text-[10px] bg-mango-vibrant text-white font-black rounded-xl hover:bg-mango-orange shadow-lg shadow-mango-vibrant/10 transition-all uppercase tracking-widest">{t('add_contribution')}</button>}
                    </div>
                </div>
            )}
            
            <AddGoalContributionModal
                isOpen={isContributionModalOpen}
                onClose={() => setIsContributionModalOpen(false)}
                onAdd={(amount) => onAddContribution(goal.id, amount)}
                goalName={goal.name}
            />
        </div>
    );
};

export default GoalCard;
