
export interface UserProfile {
  id: string; // email or guest
  name: string;
  role: 'admin' | 'member';
}

export interface Household {
  id: string;
  name:string;
  members: UserProfile[];
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  date: string;
  incomeSourceId: string;
  ownerId: string; // ID of the user who entered the transaction
  scope: 'shared' | 'personal'; // Is it a shared or personal expense
  linkedContributionId?: string; // Track which goal contribution or debt payment this transaction created
}

export interface PlannedExpense {
  id: string;
  name: string;
  amount: number;
  date?: string;
}

export interface Category {
  id: string;
  name: string;
  planned: number;
  transactions: Transaction[];
  plannedExpenses: PlannedExpense[];
  isPersonal?: boolean; // Is this a personal allowance category?
  ownerId?: string; // If personal, who owns it?
  linkedGoalId?: string; // Link to a specific savings goal
  linkedDebtId?: string; // Link to a specific debt
}

export interface ParsedTransaction {
    description: string;
    amount: number;
    category: string;
    date?: string;
}

export interface IncomeSource {
  id:string;
  name: string;
  amount: number;
  ownerId: string; // ID of the user who owns this income
}

export interface DebtPayment {
    id: string;
    amount: number;
    date: string;
    description: string;
    transactionId: string; // Reference to budget transaction
}

export interface Debt {
  id: string;
  name: string;
  balance: number;
  apr: number; // Annual Percentage Rate
  minPayment: number;
  dueDate?: number; // Day of the month (1-31)
  remindersEnabled: boolean;
  paymentHistory: DebtPayment[];
}

export interface BudgetData {
  incomeSources: IncomeSource[];
  categories: Category[];
}

export interface GoalContribution {
  id: string;
  amount: number;
  date: string;
  sourceTransactionId?: string; // Track which budget transaction created this
}

export type GoalIcon = 'Travel' | 'Home' | 'Tech' | 'Education' | 'Emergency' | 'Auto' | 'General';

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  icon: GoalIcon;
  status: 'active' | 'completed';
  contributions: GoalContribution[];
  ownerId: string; // ID of user who created it
  scope: 'shared' | 'personal';
}

export type ThemeColor = 'emerald' | 'blue' | 'indigo' | 'rose';

export type Language = 'en' | 'es';

export type CurrencyPosition = 'prefix' | 'suffix';

// --- Achievements ---

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string; // Emoji
}

export const ALL_ACHIEVEMENTS: Achievement[] = [
  { id: 'first-budget', name: 'Budget Beginner', description: 'You created your first balanced budget!', icon: '🌱' },
  { id: 'first-goal', name: 'Dreamer', description: 'You set your first savings goal.', icon: '🎯' },
  { id: 'goal-achieved', name: 'Goal Getter', description: 'Congratulations on reaching a savings goal!', icon: '🏆' },
  { id: 'debt-plan', name: 'Debt Destroyer', description: 'You generated a debt payoff plan.', icon: '⚔️' },
  { id: 'master-budgeter', name: 'Master Budgeter', description: 'You balanced your budget for three consecutive months.', icon: '👑' },
];

export interface Insight {
    type: 'warning' | 'praise' | 'info';
    message: string;
}

export interface ComprehensiveInsight {
    emoji: string;
    title: string;
    message: string;
}
