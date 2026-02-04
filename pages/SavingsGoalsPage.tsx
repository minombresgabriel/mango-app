
import React, { useState } from 'react';
import { Goal, GoalIcon } from '../types';
import GoalCard from '../components/GoalCard';
import GoalFormModal from '../components/GoalFormModal';
import { useLanguage } from '../contexts/LanguageContext';

interface SavingsGoalsPageProps {
  goals: Goal[];
  onAddGoal: (data: { name: string, targetAmount: number, targetDate: string, icon: GoalIcon, scope: 'shared' | 'personal' }) => void;
  onUpdateGoal: (id: string, data: { name: string, targetAmount: number, targetDate: string, icon: GoalIcon, scope: 'shared' | 'personal' }) => void;
  onDeleteGoal: (id: string) => void;
  onAddContribution: (id: string, amount: number) => void;
  onMarkGoalAsComplete: (id: string) => void;
}

const SavingsGoalsPage: React.FC<SavingsGoalsPageProps> = ({ goals, onAddGoal, onUpdateGoal, onDeleteGoal, onAddContribution, onMarkGoalAsComplete }) => {
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
    const { t } = useLanguage();

    const activeGoals = goals.filter(g => g.status === 'active');
    const completedGoals = goals.filter(g => g.status === 'completed');

    const handleSaveGoal = (data: { id?: string, name: string, targetAmount: number, targetDate: string, icon: GoalIcon }) => {
        // For simplicity, scope is hardcoded to shared. Can be extended later.
        const goalData = { ...data, scope: 'shared' as const };
        if (data.id) {
            onUpdateGoal(data.id, goalData);
        } else {
            onAddGoal(goalData);
        }
    };

    const handleEditGoal = (goalId: string) => {
        const goal = goals.find(g => g.id === goalId);
        if (goal) {
            setEditingGoal(goal);
            setIsFormModalOpen(true);
        }
    }
    
    const handleAddNewGoal = () => {
        setEditingGoal(null);
        setIsFormModalOpen(true);
    };

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex justify-between items-center px-1">
                <h1 className="text-3xl font-bold text-mango-dark">{t('goals_my_goals')}</h1>
                <button 
                    onClick={handleAddNewGoal}
                    className="px-5 py-3 bg-mango-vibrant text-white font-black rounded-2xl hover:bg-mango-orange shadow-lg shadow-mango-vibrant/20 transition-all duration-300 active:scale-95 uppercase tracking-widest text-xs"
                >
                    {t('goals_add_goal')}
                </button>
            </div>

            {activeGoals.length === 0 && completedGoals.length === 0 && (
                 <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-mango-divider">
                    <div className="inline-flex items-center justify-center bg-mango-vibrant/10 text-mango-vibrant h-20 w-20 rounded-3xl mb-4">
                       <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.196-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.783-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg>
                    </div>
                    <h2 className="text-2xl font-bold text-mango-dark">{t('goals_empty_title')}</h2>
                    <p className="text-mango-slate mt-2 font-bold">{t('goals_empty_subtitle')}</p>
                </div>
            )}

            {activeGoals.length > 0 && (
                <div className="space-y-4">
                    <h2 className="text-xs font-black text-mango-slate uppercase tracking-widest ml-1">{t('goals_active')}</h2>
                    <div className="grid grid-cols-1 gap-4">
                        {activeGoals.map(goal => (
                            <GoalCard
                                key={goal.id}
                                goal={goal}
                                onAddContribution={onAddContribution}
                                onUpdate={handleEditGoal}
                                onDelete={onDeleteGoal}
                                onMarkComplete={onMarkGoalAsComplete}
                            />
                        ))}
                    </div>
                </div>
            )}
            
            {completedGoals.length > 0 && (
                <div className="space-y-4">
                    <h2 className="text-xs font-black text-mango-slate uppercase tracking-widest ml-1">{t('goals_completed')}</h2>
                     <div className="grid grid-cols-1 gap-4">
                        {completedGoals.map(goal => (
                            <GoalCard
                                key={goal.id}
                                goal={goal}
                                onAddContribution={onAddContribution}
                                onUpdate={handleEditGoal}
                                onDelete={onDeleteGoal}
                                onMarkComplete={onMarkGoalAsComplete}
                            />
                        ))}
                    </div>
                </div>
            )}

            <GoalFormModal 
                isOpen={isFormModalOpen}
                onClose={() => setIsFormModalOpen(false)}
                onSave={handleSaveGoal}
                goalToEdit={editingGoal}
            />
        </div>
    );
};

export default SavingsGoalsPage;
