
import React from 'react';
import { Category, Transaction, ParsedTransaction, IncomeSource, PlannedExpense, UserProfile, Household, Goal, Debt } from '../types';
import BudgetSummary from '../components/BudgetSummary';
import IncomeManager from '../components/IncomeManager';
import CategoryList from '../components/CategoryList';
import SpendingChart from '../components/SpendingChart';
import SmartAddTransaction from '../components/SmartAddTransaction';
import AddCategoryForm from '../components/AddCategoryForm';
import { useLanguage } from '../contexts/LanguageContext';
import PlannedExpensesSummary from '../components/PlannedExpensesSummary';

interface BudgetPageProps {
  incomeSources: IncomeSource[];
  categories: Category[];
  totalIncome: number;
  totalPlanned: number;
  totalSpent: number;
  remainingToBudget: number;
  onAddIncomeSource: (name: string, amount: number) => void;
  onDeleteIncomeSource: (id: string) => void;
  onAddTransaction: (categoryId: string, transaction: Omit<Transaction, 'id' | 'ownerId' | 'scope'>) => void;
  onUpdateTransaction: (categoryId: string, transaction: Transaction) => void;
  onSmartAddTransaction: (parsedTransaction: ParsedTransaction, incomeSourceId: string) => boolean;
  onAddCategory: (name: string) => void;
  onDeleteTransaction: (categoryId: string, transactionId: string) => void;
  onDeleteCategory: (categoryId: string) => void;
  onAddPlannedExpense: (categoryId: string, name: string, amount: number, date?: string) => void;
  onDeletePlannedExpense: (categoryId: string, plannedExpenseId: string) => void;
  onUpdatePlannedExpense: (categoryId: string, plannedExpense: PlannedExpense) => void;
  onUpdateCategoryPlanned: (categoryId: string, amount: number) => void;
  onUpdateCategoryLinks: (categoryId: string, goalId?: string, debtId?: string) => void;
  onReorderCategories: (categories: Category[]) => void;
  currentMonth: string;
  currentUser: UserProfile;
  household: Household;
  goals?: Goal[];
  debts?: Debt[];
}


const BudgetPage: React.FC<BudgetPageProps> = ({
  incomeSources,
  categories,
  totalIncome,
  totalPlanned,
  totalSpent,
  remainingToBudget,
  onAddIncomeSource,
  onDeleteIncomeSource,
  onAddTransaction,
  onUpdateTransaction,
  onSmartAddTransaction,
  onAddCategory,
  onDeleteTransaction,
  onDeleteCategory,
  onAddPlannedExpense,
  onDeletePlannedExpense,
  onUpdatePlannedExpense,
  onUpdateCategoryPlanned,
  onUpdateCategoryLinks,
  onReorderCategories,
  currentMonth,
  currentUser,
  household,
  goals = [],
  debts = []
}) => {
  const { t } = useLanguage();
  return (
    <div className="space-y-6">
      <BudgetSummary
        income={totalIncome}
        planned={totalPlanned}
        spent={totalSpent}
        remainingToBudget={remainingToBudget}
        currentMonth={currentMonth}
      />
      
      <IncomeManager 
        incomeSources={incomeSources}
        categories={categories}
        onAddSource={onAddIncomeSource}
        onDeleteSource={onDeleteIncomeSource}
        household={household}
        currentUser={currentUser}
      />

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-mango-divider">
        <h2 className="text-xl font-bold text-mango-dark mb-4">{t('budget_smart_add')}</h2>
        <SmartAddTransaction
          onTransactionParsed={onSmartAddTransaction}
          categoryNames={categories.filter(c => !c.isPersonal).map(c => c.name)}
          incomeSources={incomeSources}
        />
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-mango-divider">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-mango-dark">{t('budget_categories')}</h2>
          {categories.length > 0 && (
            <p className="text-xs text-mango-slate font-medium italic">Drag cards to reorder</p>
          )}
        </div>
        <CategoryList
          categories={categories}
          incomeSources={incomeSources}
          onAddTransaction={onAddTransaction}
          onUpdateTransaction={onUpdateTransaction}
          onDeleteTransaction={onDeleteTransaction}
          onDeleteCategory={onDeleteCategory}
          onAddPlannedExpense={onAddPlannedExpense}
          onDeletePlannedExpense={onDeletePlannedExpense}
          onUpdatePlannedExpense={onUpdatePlannedExpense}
          onUpdateCategoryPlanned={onUpdateCategoryPlanned}
          onUpdateCategoryLinks={onUpdateCategoryLinks}
          onReorderCategories={onReorderCategories}
          goals={goals}
          debts={debts}
        />
        <AddCategoryForm onAddCategory={onAddCategory} />
      </div>

      <SpendingChart categories={categories} />
      <PlannedExpensesSummary categories={categories} />
    </div>
  );
};

export default BudgetPage;
