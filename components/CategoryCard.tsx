
import React, { useState, useMemo, useEffect } from 'react';
import { Category } from '../types';
import { useDisplay } from '../contexts/DisplayContext';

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

interface CategoryCardProps {
    category: Category;
    onOpenDetails: () => void;
    onUpdatePlanned: (categoryId: string, amount: number) => void;
}

const CategoryCard: React.FC<CategoryCardProps> = ({ category, onOpenDetails, onUpdatePlanned }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [plannedValue, setPlannedValue] = useState(category.planned.toString());
    const { formatAmount } = useDisplay();

    useEffect(() => {
        if (!isEditing) {
            setPlannedValue(category.planned.toString());
        }
    }, [category.planned, isEditing]);

    const spent = useMemo(() => category.transactions.reduce((sum, t) => sum + t.amount, 0), [category.transactions]);
    const remaining = category.planned - spent;
    const progress = category.planned > 0 ? (spent / category.planned) * 100 : 0;
    
    const progressBarColor = spent > category.planned ? 'text-red-500' : 'text-mango-vibrant';
    const remainingColor = remaining < 0 ? 'text-red-500' : 'text-mango-dark';

    const radius = 22;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (Math.min(progress, 100) / 100) * circumference;
    
    const handlePlannedClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (category.isPersonal) return; 
        setIsEditing(true);
    };
    
    const handleSave = () => {
        const newAmount = parseFloat(plannedValue) || 0;
        onUpdatePlanned(category.id, newAmount);
        setIsEditing(false);
    };
    
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') handleSave();
    }

    return (
        <div 
            className="group bg-white p-5 rounded-3xl shadow-sm hover:shadow-md border border-mango-divider flex flex-col justify-between cursor-pointer transition-all duration-300 animate-fade-in"
            onClick={onOpenDetails}
        >
            <div>
                <div className="flex items-center space-x-3 mb-4">
                    <div className="relative h-12 w-12 flex-shrink-0">
                        <svg className="absolute inset-0 transform -rotate-90" width="48" height="48" viewBox="0 0 56 56">
                            <circle
                                className="text-mango-light"
                                stroke="currentColor"
                                strokeWidth="4"
                                fill="transparent"
                                r={radius}
                                cx="28"
                                cy="28"
                            />
                            <circle
                                className={progressBarColor}
                                stroke="currentColor"
                                strokeWidth="4"
                                strokeLinecap="round"
                                fill="transparent"
                                r={radius}
                                cx="28"
                                cy="28"
                                style={{
                                    strokeDasharray: circumference,
                                    strokeDashoffset: spent > category.planned ? 0 : offset,
                                    transition: 'stroke-dashoffset 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
                                }}
                            />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                           <div className="h-8 w-8 rounded-full flex items-center justify-center text-lg filter group-hover:scale-110 transition-transform">
                                {getCategoryIcon(category.name)}
                           </div>
                        </div>
                    </div>
                    <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-mango-dark text-sm truncate leading-tight mb-1">{category.name}</h3>
                        <div className="flex gap-1.5 items-center">
                            {category.linkedGoalId && <span className="bg-mango-vibrant/10 text-mango-vibrant text-[10px] p-0.5 rounded-md font-bold" title="Synced to Goal">🎯</span>}
                            {category.linkedDebtId && <span className="bg-red-50 text-red-500 text-[10px] p-0.5 rounded-md font-bold" title="Synced to Debt">💳</span>}
                            <span className={`text-[10px] font-black ${progress > 100 ? 'text-red-500' : 'text-mango-slate'}`}>
                                {progress.toFixed(0)}%
                            </span>
                        </div>
                    </div>
                </div>

                <div className="flex justify-between items-end mb-4 px-1">
                    <div className="min-w-0 flex-1">
                        <p className="text-[10px] uppercase font-black text-mango-slate tracking-wider mb-1">Spent</p>
                        <p className="font-bold text-sm text-mango-dark">{formatAmount(spent)}</p>
                    </div>
                    <div className="text-right min-w-0 flex-1">
                        <p className="text-[10px] uppercase font-black text-mango-slate tracking-wider mb-1">Left</p>
                        <p className={`font-bold text-sm ${remainingColor}`}>{formatAmount(remaining)}</p>
                    </div>
                </div>
            </div>

            <div className="text-center pt-3 border-t border-mango-divider">
                <span className="text-[10px] text-mango-slate font-black uppercase tracking-widest mr-1">Planned</span>
                {isEditing ? (
                    <input 
                        type="number"
                        value={plannedValue}
                        onChange={(e) => setPlannedValue(e.target.value)}
                        onBlur={handleSave}
                        onKeyDown={handleKeyDown}
                        onClick={e => e.stopPropagation()}
                        className="w-full max-w-[80px] text-center text-xs font-bold bg-mango-light border border-mango-vibrant rounded-xl outline-none px-2 py-1"
                        autoFocus
                    />
                ) : (
                    <span 
                        className={`text-xs font-bold text-mango-slate px-2 py-1 rounded-xl transition-colors ${!category.isPersonal ? 'hover:bg-mango-vibrant hover:text-white cursor-text' : ''}`}
                        onClick={handlePlannedClick}
                    >
                        {formatAmount(category.planned)}
                    </span>
                )}
            </div>
        </div>
    );
};

export default CategoryCard;
