
import React, { useState } from 'react';
import { Category, Transaction, PlannedExpense, IncomeSource, Goal, Debt } from '../types';
import AddTransactionModal from './AddTransactionModal';
import { useLanguage } from '../contexts/LanguageContext';
import { useDisplay } from '../contexts/DisplayContext';
import ConfirmationModal from './ConfirmationModal';
import PlannedExpenseFormModal from './PlannedExpenseFormModal';


interface CategoryDetailModalProps {
    category: Category | null;
    incomeSources: IncomeSource[];
    onClose: () => void;
    onAddTransaction: (categoryId: string, transaction: Omit<Transaction, 'id' | 'ownerId' | 'scope'>) => void;
    onUpdateTransaction: (categoryId: string, transaction: Transaction) => void;
    onDeleteTransaction: (categoryId: string, transactionId: string) => void;
    onAddPlannedExpense: (categoryId: string, name: string, amount: number, date?: string) => void;
    onDeletePlannedExpense: (categoryId: string, plannedExpenseId: string) => void;
    onUpdatePlannedExpense: (categoryId: string, plannedExpense: PlannedExpense) => void;
    onDeleteCategory: (categoryId: string) => void;
    onUpdateLinks: (categoryId: string, goalId?: string, debtId?: string) => void;
    goals?: Goal[];
    debts?: Debt[];
}

const CategoryDetailModal: React.FC<CategoryDetailModalProps> = ({ 
    category, 
    incomeSources, 
    onClose, 
    onAddTransaction, 
    onUpdateTransaction, 
    onDeleteTransaction, 
    onAddPlannedExpense, 
    onDeletePlannedExpense, 
    onUpdatePlannedExpense, 
    onDeleteCategory,
    onUpdateLinks,
    goals = [],
    debts = []
}) => {
    const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
    const [transactionToEdit, setTransactionToEdit] = useState<Transaction | null>(null);
    const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
    const [transactionToDeleteId, setTransactionToDeleteId] = useState<string | null>(null);
    const [showSettings, setShowSettings] = useState(false);
    const { t } = useLanguage();
    const { formatAmount } = useDisplay();

    const [isPlannedExpenseModalOpen, setIsPlannedExpenseModalOpen] = useState(false);
    const [plannedExpenseToEdit, setPlannedExpenseToEdit] = useState<PlannedExpense | null>(null);

    if (!category) return null;

    const spent = category.transactions.reduce((sum, t) => sum + t.amount, 0);

    const handleConfirmDelete = () => {
        if(category) {
            onDeleteCategory(category.id);
            onClose(); 
        }
        setIsConfirmingDelete(false); 
    };

    const handleConfirmTransactionDelete = () => {
        if (category && transactionToDeleteId) {
            onDeleteTransaction(category.id, transactionToDeleteId);
            setTransactionToDeleteId(null);
        }
    };
    
    const handleEditClick = (transaction: Transaction) => {
        setTransactionToEdit(transaction);
        setIsTransactionModalOpen(true);
    };
    
    const handleAddClick = () => {
        setTransactionToEdit(null);
        setIsTransactionModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsTransactionModalOpen(false);
        setTransactionToEdit(null);
    };
    
    const handleOpenPlannedExpenseModal = (expense: PlannedExpense | null) => {
        setPlannedExpenseToEdit(expense);
        setIsPlannedExpenseModalOpen(true);
    };

    const handleClosePlannedExpenseModal = () => {
        setIsPlannedExpenseModalOpen(false);
        setPlannedExpenseToEdit(null);
    };

    const handleSavePlannedExpense = (expenseData: Omit<PlannedExpense, 'id'> & { id?: string }) => {
        if (!category) return;
        if (expenseData.id) {
            onUpdatePlannedExpense(category.id, { ...expenseData, id: expenseData.id } as PlannedExpense);
        } else {
            onAddPlannedExpense(category.id, expenseData.name, expenseData.amount, expenseData.date);
        }
        handleClosePlannedExpenseModal();
    };


    return (
        <>
            <div className="fixed inset-0 bg-mango-dark/60 backdrop-blur-sm flex justify-center items-center z-50 p-4" onClick={onClose}>
                <div 
                    className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-lg animate-fade-in border border-mango-divider"
                    onClick={e => e.stopPropagation()}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="category-detail-title"
                >
                    <div className="flex justify-between items-start mb-6">
                        <div className="flex-1 min-w-0">
                            <h2 id="category-detail-title" className="text-3xl font-black text-mango-dark leading-tight">{category.name}</h2>
                            <p className="text-sm font-bold text-mango-slate mt-1">
                                {formatAmount(spent)} gastados de {formatAmount(category.planned)}
                            </p>
                        </div>
                        <div className="flex items-center space-x-1 flex-shrink-0 ml-4">
                             <button
                                onClick={() => setShowSettings(!showSettings)}
                                className={`p-2 rounded-xl transition-all ${showSettings ? 'bg-mango-vibrant text-white shadow-md' : 'text-mango-slate hover:text-mango-dark hover:bg-mango-light'}`}
                                title="Sincronización"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                            </button>
                            {!category.isPersonal && (
                                <button
                                    onClick={() => setIsConfirmingDelete(true)}
                                    className="p-2 text-mango-slate hover:text-red-600 rounded-xl hover:bg-red-50 transition-all"
                                    title={t('delete_category_title')}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                </button>
                            )}
                            <button
                                onClick={onClose}
                                className="p-2 text-mango-slate hover:text-mango-dark rounded-xl hover:bg-mango-light transition-all"
                                aria-label="Cerrar"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>
                    </div>

                    {showSettings && (
                        <div className="bg-mango-vibrant/5 p-5 rounded-2xl border border-mango-vibrant/10 mb-8 animate-fade-in">
                            <h3 className="text-xs font-black text-mango-orange mb-4 flex items-center uppercase tracking-[0.2em]">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.826L10.242 9.172a4 4 0 015.656 0l4 4a4 4 0 01-5.656 5.656l-1.102 1.101" /></svg>
                                Funciones Inteligentes
                            </h3>
                            <div className="space-y-5">
                                <div>
                                    <label className="block text-[10px] font-black text-mango-slate uppercase tracking-widest mb-1.5 ml-1">Sincronizar con Meta</label>
                                    <select 
                                        value={category.linkedGoalId || ''} 
                                        onChange={(e) => onUpdateLinks(category.id, e.target.value || undefined, category.linkedDebtId)}
                                        className="w-full bg-white border border-mango-divider rounded-xl text-sm p-3 font-bold text-mango-dark focus:ring-2 focus:ring-mango-vibrant outline-none"
                                    >
                                        <option value="">Ninguna</option>
                                        {goals.filter(g => g.status === 'active').map(goal => (
                                            <option key={goal.id} value={goal.id}>{goal.name} (🎯)</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-mango-slate uppercase tracking-widest mb-1.5 ml-1">Sincronizar con Deuda</label>
                                    <select 
                                        value={category.linkedDebtId || ''} 
                                        onChange={(e) => onUpdateLinks(category.id, category.linkedGoalId, e.target.value || undefined)}
                                        className="w-full bg-white border border-mango-divider rounded-xl text-sm p-3 font-bold text-mango-dark focus:ring-2 focus:ring-mango-vibrant outline-none"
                                    >
                                        <option value="">Ninguna</option>
                                        {debts.map(debt => (
                                            <option key={debt.id} value={debt.id}>{debt.name} (💳)</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="grid md:grid-cols-2 gap-6 max-h-[55vh] overflow-y-auto pr-1">
                        <div className="space-y-4">
                             <div className="flex justify-between items-center px-1">
                                <h4 className="text-[10px] font-black text-mango-slate uppercase tracking-[0.2em]">{t('planned_expenses')}</h4>
                                {!category.isPersonal && (
                                    <button onClick={() => handleOpenPlannedExpenseModal(null)} className="text-[9px] font-black bg-mango-leaf text-white py-1 px-3 rounded-lg hover:bg-mango-leaf/90 transition-colors uppercase tracking-widest">
                                        {t('add')}
                                    </button>
                                )}
                            </div>
                            <ul className="space-y-2">
                                {category.plannedExpenses.length > 0 ? (
                                    category.plannedExpenses.map(pe => (
                                        <li key={pe.id} className="flex justify-between items-center p-3 rounded-2xl bg-mango-light border border-mango-divider group transition-all hover:bg-white hover:border-mango-vibrant/30">
                                            <div className="min-w-0">
                                                <span className="text-mango-dark font-bold block truncate text-sm">{pe.name}</span>
                                                {pe.date && <p className="text-[9px] font-black text-mango-slate uppercase tracking-widest">{new Date(pe.date).toLocaleDateString()}</p>}
                                            </div>
                                            <div className="flex items-center space-x-2 flex-shrink-0">
                                                <span className="font-black text-mango-dark text-sm">{formatAmount(pe.amount)}</span>
                                                <button onClick={() => handleOpenPlannedExpenseModal(pe)} className="p-1 text-mango-slate hover:text-mango-vibrant opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" /></svg>
                                                </button>
                                            </div>
                                        </li>
                                    ))
                                ) : <p className="text-xs text-mango-slate font-bold text-center py-4 italic bg-mango-light rounded-2xl border border-dashed border-mango-divider">Sin gastos planeados</p>}
                            </ul>
                        </div>

                        <div className="space-y-4">
                            <div className="flex justify-between items-center px-1">
                                <h4 className="text-[10px] font-black text-mango-slate uppercase tracking-[0.2em]">{t('transactions')}</h4>
                                <button onClick={handleAddClick} className="text-[9px] font-black bg-mango-vibrant text-white py-1 px-3 rounded-lg hover:bg-mango-orange transition-all shadow-md shadow-mango-vibrant/10 uppercase tracking-widest disabled:opacity-50" disabled={incomeSources.length === 0}>
                                    {t('add')}
                                </button>
                            </div>
                            <ul className="space-y-2">
                                {category.transactions.length > 0 ? (
                                    category.transactions.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(transaction => {
                                        return (
                                        <li key={transaction.id} className="flex justify-between items-start p-3 rounded-2xl bg-mango-light border border-mango-divider relative overflow-hidden group transition-all hover:bg-white hover:border-mango-vibrant/30">
                                            {transaction.linkedContributionId && <div className="absolute top-0 right-0 h-1 w-full bg-mango-vibrant/40" title="Registro Sincronizado"></div>}
                                            <div className="min-w-0">
                                                <p className="text-mango-dark font-bold truncate text-sm">{transaction.description}</p>
                                                <p className="text-[9px] font-black text-mango-slate uppercase tracking-widest">{new Date(transaction.date).toLocaleDateString()}</p>
                                            </div>
                                            <div className="flex items-center space-x-2 flex-shrink-0 ml-2">
                                                <span className="font-black text-mango-dark text-sm">{formatAmount(transaction.amount)}</span>
                                                <button onClick={() => setTransactionToDeleteId(transaction.id)} className="p-1 text-red-300 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                                </button>
                                            </div>
                                        </li>
                                    )})
                                ) : <p className="text-xs text-mango-slate font-bold text-center py-4 italic bg-mango-light rounded-2xl border border-dashed border-mango-divider">Sin transacciones</p>}
                                </ul>
                        </div>
                    </div>
                </div>
            </div>
             <AddTransactionModal
                isOpen={isTransactionModalOpen}
                onClose={handleCloseModal}
                onAddTransaction={(newTransaction) => onAddTransaction(category.id, newTransaction)}
                onUpdateTransaction={(transactionToUpdate) => onUpdateTransaction(category.id, transactionToUpdate)}
                incomeSources={incomeSources}
                transactionToEdit={transactionToEdit}
            />
            <ConfirmationModal
                isOpen={isConfirmingDelete}
                onClose={() => setIsConfirmingDelete(false)}
                onConfirm={handleConfirmDelete}
                title={t('delete_category_title')}
                confirmText={t('delete')}
            >
                <p>¿Estás seguro de que quieres eliminar la categoría <span className="font-bold text-mango-dark">{category.name}</span>?</p>
            </ConfirmationModal>
            <ConfirmationModal
                isOpen={!!transactionToDeleteId}
                onClose={() => setTransactionToDeleteId(null)}
                onConfirm={handleConfirmTransactionDelete}
                title={t('delete_transaction_title')}
                confirmText={t('delete')}
            >
                <p>{t('delete_transaction_confirm')}</p>
            </ConfirmationModal>
            <PlannedExpenseFormModal
                isOpen={isPlannedExpenseModalOpen}
                onClose={handleClosePlannedExpenseModal}
                onSave={handleSavePlannedExpense}
                expenseToEdit={plannedExpenseToEdit}
            />
        </>
    );
};

export default CategoryDetailModal;
