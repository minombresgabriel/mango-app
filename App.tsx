
import React, { useState, useMemo, useEffect } from 'react';
import { Category, Transaction, ParsedTransaction, IncomeSource, PlannedExpense, BudgetData, Goal, GoalIcon, UserProfile, Household, ALL_ACHIEVEMENTS, Debt, DebtPayment } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import { v4 as uuidv4 } from 'uuid';
import { useAuth } from './contexts/AuthContext';
import Auth from './components/Auth';
import HomePage from './pages/HomePage';
import BudgetPage from './pages/BudgetPage';
import DebtPlannerPage from './pages/DebtPlannerPage';
import SavingsGoalsPage from './pages/SavingsGoalsPage';
import SettingsPage from './pages/SettingsPage';
import QuickAddButton from './components/QuickAddButton';
import QuickAddModal from './components/QuickAddModal';
import Toast from './components/Toast';
import Onboarding from './components/Onboarding';
import InsightsPage from './pages/InsightsPage';


const DEFAULT_CATEGORIES: Category[] = [
  { id: '1', name: 'Housing', planned: 0, transactions: [], plannedExpenses: [] },
  { id: '2', name: 'Transportation', planned: 0, transactions: [], plannedExpenses: [] },
  { id: '3', name: 'Food', planned: 0, transactions: [], plannedExpenses: [] },
  { id: '4', name: 'Utilities', planned: 0, transactions: [], plannedExpenses: [] },
  { id: '5', name: 'Personal', planned: 0, transactions: [], plannedExpenses: [] },
  { id: '6', name: 'Health', planned: 0, transactions: [], plannedExpenses: [] },
  { id: '7', name: 'Savings', planned: 0, transactions: [], plannedExpenses: [] },
  { id: '8', name: 'Entertainment', planned: 0, transactions: [], plannedExpenses: [] },
];

const EMPTY_BUDGET_DATA: BudgetData = { incomeSources: [], categories: DEFAULT_CATEGORIES };
const getCurrentMonthString = () => new Date().toISOString().slice(0, 7); // YYYY-MM

const MainApp = ({ currentUser, household, onLogout }: { currentUser: UserProfile, household: Household, onLogout: () => void }) => {
  const [currentPage, setCurrentPage] = useState('home');
  const [currentMonth, setCurrentMonth] = useState(getCurrentMonthString());
  const [budgets, setBudgets] = useLocalStorage<Record<string, BudgetData>>('budgets', {});
  const [goals, setGoals] = useLocalStorage<Goal[]>('goals', []);
  const [debts, setDebts] = useLocalStorage<Debt[]>('debts', []);

  // --- UI State ---
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [unlockedAchievements, setUnlockedAchievements] = useLocalStorage<string[]>('unlocked-achievements', []);
  const [onboardingComplete, setOnboardingComplete] = useLocalStorage<boolean>('onboarding-complete', false);


  const updateCurrentMonthBudget = (data: Partial<BudgetData>) => {
      setBudgets(prev => ({
          ...prev,
          [currentMonth]: { ...(prev[currentMonth] || EMPTY_BUDGET_DATA), ...data }
      }));
  }

  useEffect(() => {
    if (!budgets[currentMonth]) {
      const allMonths = Object.keys(budgets).sort();
      const lastMonthWithData = allMonths.filter(m => m < currentMonth).pop();
      const templateBudget = lastMonthWithData ? budgets[lastMonthWithData] : null;

      const getInitialCategories = () => {
          if (templateBudget) {
              return templateBudget.categories.filter(c => !c.isPersonal).map(c => ({
                  ...c,
                  id: uuidv4(),
                  transactions: [],
                  plannedExpenses: c.plannedExpenses.map(pe => ({ ...pe, id: uuidv4() }))
              }));
          }
          return DEFAULT_CATEGORIES.map(c => ({
              ...c,
              id: uuidv4(),
              transactions: [],
              plannedExpenses: []
          }));
      };

      const newBudgetData: BudgetData = {
        incomeSources: templateBudget?.incomeSources || [],
        categories: getInitialCategories()
      };

      setBudgets(prev => ({
        ...prev,
        [currentMonth]: newBudgetData
      }));
    }
  }, [currentMonth, budgets, setBudgets]);
  

  const currentBudgetData = useMemo(() => {
    return budgets[currentMonth] || EMPTY_BUDGET_DATA;
  }, [budgets, currentMonth]);
  
  const { incomeSources, categories } = currentBudgetData;

  const totalIncome = useMemo(() => incomeSources.reduce((sum, source) => sum + source.amount, 0), [incomeSources]);
  const totalPlanned = useMemo(() => categories.reduce((sum, cat) => sum + cat.planned, 0), [categories]);
  const totalSpent = useMemo(() => categories.reduce((sum, cat) => sum + cat.transactions.reduce((tsum, t) => tsum + t.amount, 0), 0), [categories]);
  const remainingToBudget = useMemo(() => totalIncome - totalPlanned, [totalIncome, totalPlanned]);

  // --- Achievement Logic ---
  const unlockAchievement = (id: string) => {
    if (!unlockedAchievements.includes(id)) {
      const achievement = ALL_ACHIEVEMENTS.find(a => a.id === id);
      if (achievement) {
        setUnlockedAchievements(prev => [...prev, id]);
        setToastMessage(`${achievement.icon} Achievement Unlocked: ${achievement.name}`);
      }
    }
  };

  useEffect(() => {
    if(totalIncome > 0 && remainingToBudget >= -1 && remainingToBudget <= 1) {
      unlockAchievement('first-budget');
    }
  }, [remainingToBudget, totalIncome]);


  const handleAddIncomeSource = (name: string, amount: number) => {
    const newSource: IncomeSource = { id: uuidv4(), name, amount, ownerId: currentUser.id };
    updateCurrentMonthBudget({ incomeSources: [...incomeSources, newSource] });
  };

  const handleDeleteIncomeSource = (id: string) => {
    updateCurrentMonthBudget({ incomeSources: incomeSources.filter(source => source.id !== id) });
  };

  // --- SYNC ENGINE HANDLERS ---

  const handleAddTransaction = (categoryId: string, transaction: Omit<Transaction, 'id' | 'ownerId' | 'scope'>) => {
    const targetCategory = categories.find(c => c.id === categoryId);
    if (!targetCategory) return;
    
    const scope = targetCategory.isPersonal ? 'personal' : 'shared';
    const transactionId = uuidv4();
    let syncId: string | undefined;

    // 1. Link to Goals
    if (targetCategory.linkedGoalId) {
        const goal = goals.find(g => g.id === targetCategory.linkedGoalId);
        if (goal && goal.status === 'active') {
            syncId = uuidv4();
            setGoals(prev => prev.map(g => {
                if (g.id === targetCategory.linkedGoalId) {
                    return {
                        ...g,
                        currentAmount: g.currentAmount + transaction.amount,
                        contributions: [...g.contributions, {
                            id: syncId!,
                            amount: transaction.amount,
                            date: transaction.date,
                            sourceTransactionId: transactionId
                        }]
                    };
                }
                return g;
            }));
            setToastMessage(`🎯 Synced to Goal: ${goal.name}`);
        }
    }

    // 2. Link to Debts
    if (targetCategory.linkedDebtId) {
        const debt = debts.find(d => d.id === targetCategory.linkedDebtId);
        if (debt) {
            syncId = uuidv4();
            setDebts(prev => prev.map(d => {
                if (d.id === targetCategory.linkedDebtId) {
                    const newPayment: DebtPayment = {
                        id: syncId!,
                        amount: transaction.amount,
                        date: transaction.date,
                        description: transaction.description,
                        transactionId: transactionId
                    };
                    return { 
                        ...d, 
                        balance: Math.max(0, d.balance - transaction.amount),
                        paymentHistory: [newPayment, ...d.paymentHistory]
                    };
                }
                return d;
            }));
            setToastMessage(`💳 Payment Applied to: ${debt.name}`);
        }
    }

    const updatedCategories = categories.map(cat => {
      if (cat.id === categoryId) {
        const newTransaction: Transaction = {
            ...transaction,
            id: transactionId,
            ownerId: currentUser.id,
            scope,
            linkedContributionId: syncId,
        };
        return { ...cat, transactions: [...cat.transactions, newTransaction] };
      }
      return cat;
    });
    updateCurrentMonthBudget({ categories: updatedCategories });
  };
  
  const handleUpdateTransaction = (categoryId: string, updatedTransaction: Transaction) => {
    const targetCategory = categories.find(c => c.id === categoryId);
    const oldTransaction = targetCategory?.transactions.find(t => t.id === updatedTransaction.id);
    
    if (targetCategory && oldTransaction) {
        // Reverse old sync
        if (targetCategory.linkedGoalId) {
            setGoals(prev => prev.map(g => {
                if (g.id === targetCategory.linkedGoalId) {
                    return {
                        ...g,
                        currentAmount: g.currentAmount - oldTransaction.amount,
                        contributions: g.contributions.filter(c => c.sourceTransactionId !== oldTransaction.id)
                    };
                }
                return g;
            }));
        }
        if (targetCategory.linkedDebtId) {
            setDebts(prev => prev.map(d => {
                if (d.id === targetCategory.linkedDebtId) {
                    return { 
                        ...d, 
                        balance: d.balance + oldTransaction.amount,
                        paymentHistory: d.paymentHistory.filter(p => p.transactionId !== oldTransaction.id)
                    };
                }
                return d;
            }));
        }

        // Apply new sync (re-using sync logic from add)
        let syncId: string | undefined;
        if (targetCategory.linkedGoalId) {
            const goal = goals.find(g => g.id === targetCategory.linkedGoalId);
            if (goal && goal.status === 'active') {
                syncId = uuidv4();
                setGoals(prev => prev.map(g => {
                    if (g.id === targetCategory.linkedGoalId) {
                        return {
                            ...g,
                            currentAmount: g.currentAmount + updatedTransaction.amount,
                            contributions: [...g.contributions, {
                                id: syncId!,
                                amount: updatedTransaction.amount,
                                date: updatedTransaction.date,
                                sourceTransactionId: updatedTransaction.id
                            }]
                        };
                    }
                    return g;
                }));
            }
        }
        if (targetCategory.linkedDebtId) {
            const debt = debts.find(d => d.id === targetCategory.linkedDebtId);
            if (debt) {
                syncId = uuidv4();
                setDebts(prev => prev.map(d => {
                    if (d.id === targetCategory.linkedDebtId) {
                        const newPayment: DebtPayment = {
                            id: syncId!,
                            amount: updatedTransaction.amount,
                            date: updatedTransaction.date,
                            description: updatedTransaction.description,
                            transactionId: updatedTransaction.id
                        };
                        return { 
                            ...d, 
                            balance: Math.max(0, d.balance - updatedTransaction.amount),
                            paymentHistory: [newPayment, ...d.paymentHistory]
                        };
                    }
                    return d;
                }));
            }
        }
        updatedTransaction.linkedContributionId = syncId;
    }

    const updatedCategories = categories.map(cat => {
      if (cat.id === categoryId) {
        return {
          ...cat,
          transactions: cat.transactions.map(t => t.id === updatedTransaction.id ? updatedTransaction : t)
        };
      }
      return cat;
    });
    updateCurrentMonthBudget({ categories: updatedCategories });
  };

  const handleDeleteTransaction = (categoryId: string, transactionId: string) => {
    const targetCategory = categories.find(c => c.id === categoryId);
    const transactionToDelete = targetCategory?.transactions.find(t => t.id === transactionId);

    if (targetCategory && transactionToDelete) {
        // Reverse Sync
        if (targetCategory.linkedGoalId) {
            setGoals(prev => prev.map(g => {
                if (g.id === targetCategory.linkedGoalId) {
                    return {
                        ...g,
                        currentAmount: g.currentAmount - transactionToDelete.amount,
                        contributions: g.contributions.filter(c => c.sourceTransactionId !== transactionToDelete.id)
                    };
                }
                return g;
            }));
        }
        if (targetCategory.linkedDebtId) {
            setDebts(prev => prev.map(d => {
                if (d.id === targetCategory.linkedDebtId) {
                    return { 
                        ...d, 
                        balance: d.balance + transactionToDelete.amount,
                        paymentHistory: d.paymentHistory.filter(p => p.transactionId !== transactionToDelete.id)
                    };
                }
                return d;
            }));
        }
    }

    const updatedCategories = categories.map(cat => cat.id === categoryId ? { ...cat, transactions: cat.transactions.filter(t => t.id !== transactionId) } : cat);
    updateCurrentMonthBudget({ categories: updatedCategories });
  };

  // --- GENERAL HANDLERS ---

  const handleSmartAddTransaction = (parsedTransaction: ParsedTransaction, incomeSourceId: string) => {
    const targetCategory = categories.find(c => c.name.toLowerCase() === parsedTransaction.category.toLowerCase() && !c.isPersonal);
    if (targetCategory) {
      handleAddTransaction(targetCategory.id, {
        description: parsedTransaction.description,
        amount: parsedTransaction.amount,
        date: parsedTransaction.date || new Date().toISOString(),
        incomeSourceId,
      });
      return true;
    }
    return false;
  };

  const handleAddCategory = (name: string) => {
    const newCategory: Category = { id: uuidv4(), name, planned: 0, transactions: [], plannedExpenses: [] };
    updateCurrentMonthBudget({ categories: [...categories, newCategory] });
  };

  const handleUpdateCategoryPlannedAmount = (categoryId: string, amount: number) => {
    const updatedCategories = categories.map(cat => 
        cat.id === categoryId ? { ...cat, planned: amount } : cat
    );
    updateCurrentMonthBudget({ categories: updatedCategories });
  };
  
  const handleUpdateCategoryLinks = (categoryId: string, linkedGoalId?: string, linkedDebtId?: string) => {
    const updatedCategories = categories.map(cat => 
        cat.id === categoryId ? { ...cat, linkedGoalId, linkedDebtId } : cat
    );
    updateCurrentMonthBudget({ categories: updatedCategories });
    setToastMessage("Category links updated!");
  };

  const handleReorderCategories = (newCategories: Category[]) => {
    updateCurrentMonthBudget({ categories: newCategories });
  };
  
  const handleAddPlannedExpense = (categoryId: string, name: string, amount: number, date?: string) => {
    const updatedCategories = categories.map(cat => {
        if (cat.id === categoryId) {
            const newPlannedExpense: PlannedExpense = { id: uuidv4(), name, amount, date };
            const updatedPlannedExpenses = [...cat.plannedExpenses, newPlannedExpense];
            const newPlannedTotal = updatedPlannedExpenses.reduce((sum, pe) => sum + pe.amount, 0);
            return { ...cat, plannedExpenses: updatedPlannedExpenses, planned: newPlannedTotal };
        }
        return cat;
    });
    updateCurrentMonthBudget({ categories: updatedCategories });
  };

  const handleDeletePlannedExpense = (categoryId: string, plannedExpenseId: string) => {
      const updatedCategories = categories.map(cat => {
          if (cat.id === categoryId) {
              const updatedPlannedExpenses = cat.plannedExpenses.filter(pe => pe.id !== plannedExpenseId);
              const newPlannedTotal = updatedPlannedExpenses.reduce((sum, pe) => sum + pe.amount, 0);
              return { ...cat, plannedExpenses: updatedPlannedExpenses, planned: newPlannedTotal };
          }
          return cat;
      });
      updateCurrentMonthBudget({ categories: updatedCategories });
  };
  
  const handleUpdatePlannedExpense = (categoryId: string, updatedPlannedExpense: PlannedExpense) => {
    const updatedCategories = categories.map(cat => {
        if (cat.id === categoryId) {
            const updatedPlannedExpenses = cat.plannedExpenses.map(pe => 
                pe.id === updatedPlannedExpense.id ? updatedPlannedExpense : pe
            );
            const newPlannedTotal = updatedPlannedExpenses.reduce((sum, pe) => sum + pe.amount, 0);
            return { ...cat, plannedExpenses: updatedPlannedExpenses, planned: newPlannedTotal };
        }
        return cat;
    });
    updateCurrentMonthBudget({ categories: updatedCategories });
  };

  const handleDeleteCategory = (categoryId: string) => {
    const categoryToDelete = categories.find(c => c.id === categoryId);
    if (categoryToDelete?.isPersonal) {
        alert("Personal allowance categories cannot be deleted.");
        return;
    }
    updateCurrentMonthBudget({ categories: categories.filter(cat => cat.id !== categoryId) });
  }
  
  // --- GOALS HANDLERS ---
  const handleAddGoal = (goalData: { name: string, targetAmount: number, targetDate: string, icon: GoalIcon, scope: 'shared' | 'personal' }) => {
    const newGoal: Goal = {
      ...goalData,
      id: uuidv4(),
      currentAmount: 0,
      status: 'active',
      contributions: [],
      ownerId: currentUser.id,
    };
    setGoals(prev => [...prev, newGoal]);
    unlockAchievement('first-goal');
  }

  const handleUpdateGoal = (goalId: string, goalData: { name: string, targetAmount: number, targetDate: string, icon: GoalIcon, scope: 'shared' | 'personal' }) => {
    setGoals(prev => prev.map(g => g.id === goalId ? { ...g, ...goalData } : g));
  }

  const handleDeleteGoal = (goalId: string) => {
    setGoals(prev => prev.filter(g => g.id !== goalId));
  }
  
  const handleAddContribution = (goalId: string, amount: number) => {
    setGoals(prev => prev.map(g => {
      if (g.id === goalId) {
        const newContribution = { id: uuidv4(), amount, date: new Date().toISOString() };
        return {
          ...g,
          currentAmount: g.currentAmount + amount,
          contributions: [...g.contributions, newContribution],
        };
      }
      return g;
    }));
  }
  
  const handleMarkGoalAsComplete = (goalId: string) => {
    setGoals(prev => prev.map(g => g.id === goalId ? { ...g, status: 'completed' } : g));
    unlockAchievement('goal-achieved');
  }

  // --- DEBT HANDLERS ---
  const handleAddDebt = (debt: Omit<Debt, 'id' | 'paymentHistory'>) => {
    const newDebt: Debt = { ...debt, id: uuidv4(), paymentHistory: [] };
    setDebts(prev => [...prev, newDebt]);
    setToastMessage(`💳 Account Added: ${debt.name}`);
  };

  const handleDeleteDebt = (id: string) => {
    setDebts(prev => prev.filter(d => d.id !== id));
    setToastMessage("Debt Account Removed.");
  };

  const renderContent = () => {
    switch (currentPage) {
      case 'home':
        return (
          <HomePage
            income={totalIncome}
            planned={totalPlanned}
            spent={totalSpent}
            remainingToBudget={remainingToBudget}
            categories={categories}
            onSmartAddTransaction={handleSmartAddTransaction}
            categoryNames={categories.filter(c => !c.isPersonal).map(c => c.name)}
            currentMonth={currentMonth}
            budgets={budgets}
            incomeSources={incomeSources}
            goals={goals}
            debts={debts}
          />
        );
      case 'budget':
        return (
          <BudgetPage
            incomeSources={incomeSources}
            categories={categories}
            totalIncome={totalIncome}
            totalPlanned={totalPlanned}
            totalSpent={totalSpent}
            remainingToBudget={remainingToBudget}
            onAddIncomeSource={handleAddIncomeSource}
            onDeleteIncomeSource={handleDeleteIncomeSource}
            onAddTransaction={handleAddTransaction}
            onUpdateTransaction={handleUpdateTransaction}
            onSmartAddTransaction={handleSmartAddTransaction}
            onAddCategory={handleAddCategory}
            onDeleteTransaction={handleDeleteTransaction}
            onDeleteCategory={handleDeleteCategory}
            onAddPlannedExpense={handleAddPlannedExpense}
            onDeletePlannedExpense={handleDeletePlannedExpense}
            onUpdatePlannedExpense={handleUpdatePlannedExpense}
            onUpdateCategoryPlanned={handleUpdateCategoryPlannedAmount}
            onUpdateCategoryLinks={handleUpdateCategoryLinks}
            onReorderCategories={handleReorderCategories}
            currentMonth={currentMonth}
            household={household}
            currentUser={currentUser}
            goals={goals}
            debts={debts}
          />
        );
      case 'insights':
        return <InsightsPage budgets={budgets} currentMonth={currentMonth} />;
      case 'debt':
        return <DebtPlannerPage 
          debts={debts} 
          onAddDebt={handleAddDebt} 
          onDeleteDebt={handleDeleteDebt} 
          onUnlockAchievement={unlockAchievement} 
        />;
      case 'goals':
        return <SavingsGoalsPage
          goals={goals}
          onAddGoal={handleAddGoal}
          onUpdateGoal={handleUpdateGoal}
          onDeleteGoal={handleDeleteGoal}
          onAddContribution={handleAddContribution}
          onMarkGoalAsComplete={handleMarkGoalAsComplete}
        />;
      case 'settings':
        return <SettingsPage unlockedAchievements={unlockedAchievements} />;
      default:
        return <HomePage 
            income={totalIncome}
            planned={totalPlanned}
            spent={totalSpent}
            remainingToBudget={remainingToBudget}
            categories={categories}
            onSmartAddTransaction={handleSmartAddTransaction}
            categoryNames={categories.filter(c => !c.isPersonal).map(c => c.name)}
            currentMonth={currentMonth}
            budgets={budgets}
            incomeSources={incomeSources}
            goals={goals}
            debts={debts}
        />;
    }
  };

  return (
    <div className="relative mx-auto max-w-lg min-h-screen bg-[#f8faf9] custom-shadow flex flex-col">
      {!onboardingComplete && 
          <Onboarding 
              onComplete={() => setOnboardingComplete(true)}
              setCurrentPage={setCurrentPage}
              remainingToBudget={remainingToBudget}
              totalIncome={totalIncome}
          />
      }
      <Header user={currentUser.name} onLogout={onLogout} currentMonth={currentMonth} onMonthChange={setCurrentMonth} />
      <main className="flex-grow p-6 overflow-y-auto pb-32">
        {renderContent()}
      </main>
      <BottomNav currentPage={currentPage} onNavigate={(p) => setCurrentPage(p as any)} />
      <QuickAddButton onClick={() => setIsQuickAddOpen(true)} />
      <QuickAddModal 
          isOpen={isQuickAddOpen}
          onClose={() => setIsQuickAddOpen(false)}
          onTransactionParsed={handleSmartAddTransaction}
          categoryNames={categories.filter(c => !c.isPersonal).map(c => c.name)}
          incomeSources={incomeSources}
      />
      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </div>
  );
};

export default function App() {
  const { currentUser, household, logout } = useAuth();

  if (!currentUser || !household) {
    return <Auth />;
  }

  return <MainApp currentUser={currentUser} household={household} onLogout={logout} />;
}
