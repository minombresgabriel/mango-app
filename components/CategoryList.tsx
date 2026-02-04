
import React, { useState, useEffect } from 'react';
import { Category, Transaction, IncomeSource, PlannedExpense, Goal, Debt } from '../types';
import CategoryCard from './CategoryCard';
import CategoryDetailModal from './CategoryDetailModal';
import { useLanguage } from '../contexts/LanguageContext';

interface CategoryListProps {
  categories: Category[];
  incomeSources: IncomeSource[];
  onAddTransaction: (categoryId: string, transaction: Omit<Transaction, 'id' | 'ownerId' | 'scope'>) => void;
  onUpdateTransaction: (categoryId: string, transaction: Transaction) => void;
  onDeleteTransaction: (categoryId: string, transactionId: string) => void;
  onDeleteCategory: (categoryId: string) => void;
  onAddPlannedExpense: (categoryId: string, name: string, amount: number, date?: string) => void;
  onDeletePlannedExpense: (categoryId: string, plannedExpenseId: string) => void;
  onUpdatePlannedExpense: (categoryId: string, plannedExpense: PlannedExpense) => void;
  onUpdateCategoryPlanned: (categoryId: string, amount: number) => void;
  onUpdateCategoryLinks: (categoryId: string, goalId?: string, debtId?: string) => void;
  onReorderCategories: (categories: Category[]) => void;
  goals?: Goal[];
  debts?: Debt[];
}

const CategoryList: React.FC<CategoryListProps> = ({ 
    categories, 
    incomeSources, 
    onAddTransaction, 
    onUpdateTransaction,
    onDeleteTransaction, 
    onDeleteCategory, 
    onAddPlannedExpense, 
    onDeletePlannedExpense,
    onUpdatePlannedExpense,
    onUpdateCategoryPlanned,
    onUpdateCategoryLinks,
    onReorderCategories,
    goals = [],
    debts = []
}) => {
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [draggedItemIndex, setDraggedItemIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const { t } = useLanguage();

  useEffect(() => {
    if (selectedCategory) {
      const updatedCategory = categories.find(c => c.id === selectedCategory.id);
      setSelectedCategory(updatedCategory || null); 
    }
  }, [categories]);

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedItemIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    setTimeout(() => {
        (e.target as HTMLElement).style.opacity = '0.5';
    }, 0);
  };

  const handleDragEnd = (e: React.DragEvent) => {
    setDraggedItemIndex(null);
    setDragOverIndex(null);
    (e.target as HTMLElement).style.opacity = '1';
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    setDragOverIndex(index);
  };

  const handleDrop = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedItemIndex === null || draggedItemIndex === index) return;

    const newCategories = [...categories];
    const draggedItem = newCategories[draggedItemIndex];
    newCategories.splice(draggedItemIndex, 1);
    newCategories.splice(index, 0, draggedItem);

    onReorderCategories(newCategories);
    setDraggedItemIndex(null);
    setDragOverIndex(null);
  };

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {categories.length > 0 ? (
          categories.map((category, index) => (
            <div
              key={category.id}
              draggable
              onDragStart={(e) => handleDragStart(e, index)}
              onDragEnd={handleDragEnd}
              onDragOver={(e) => handleDragOver(e, index)}
              onDrop={(e) => handleDrop(e, index)}
              onDragLeave={() => setDragOverIndex(null)}
              className={`transition-all duration-200 cursor-grab active:cursor-grabbing rounded-3xl ${
                  dragOverIndex === index ? 'ring-4 ring-dashed ring-mango-vibrant/50 scale-[1.02] bg-mango-light' : ''
              }`}
              aria-label={`Category ${category.name}. Drag to reorder.`}
            >
              <CategoryCard
                category={category}
                onOpenDetails={() => setSelectedCategory(category)}
                onUpdatePlanned={onUpdateCategoryPlanned}
              />
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12 px-6 bg-mango-light rounded-3xl border-2 border-dashed border-mango-divider animate-fade-in">
             <div className="text-4xl mb-4">🌱</div>
             <p className="text-mango-slate font-bold text-lg leading-relaxed">
                {t('no_categories_yet')}
             </p>
          </div>
        )}
      </div>
      <CategoryDetailModal
        category={selectedCategory}
        onClose={() => setSelectedCategory(null)}
        incomeSources={incomeSources}
        onAddTransaction={onAddTransaction}
        onUpdateTransaction={onUpdateTransaction}
        onDeleteTransaction={onDeleteTransaction}
        onAddPlannedExpense={onAddPlannedExpense}
        onDeletePlannedExpense={onDeletePlannedExpense}
        onUpdatePlannedExpense={onUpdatePlannedExpense}
        onDeleteCategory={onDeleteCategory}
        onUpdateLinks={onUpdateCategoryLinks}
        goals={goals}
        debts={debts}
      />
    </>
  );
};

export default CategoryList;
