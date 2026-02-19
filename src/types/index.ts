export type TransactionType = 'income' | 'expense';
export type CategoryName = 'Housing'|'Food'|'Transport'|'Health'|'Entertainment'|'Shopping'|'Savings'|'Utilities'|'Education'|'Debt'|'Investments'|'Income'|'Freelance'|'Other';

export interface Category { name: CategoryName; icon: string; color: string; defaultBudget: number; type: 'expense'|'income'|'both'; }
export interface Transaction { id: string; date: string; description: string; category: CategoryName; amount: number; type: TransactionType; notes?: string; tags?: string[]; isRecurring?: boolean; }
export interface RecurringTransaction { id: string; description: string; category: CategoryName; amount: number; type: TransactionType; frequency: 'weekly'|'biweekly'|'monthly'|'yearly'; nextDate: string; active: boolean; }
export interface Budget { category: CategoryName; limit: number; period: 'monthly'|'yearly'; rollover: boolean; }
export interface Goal { id: string; name: string; targetAmount: number; currentAmount: number; deadline?: string; category: 'emergency'|'vacation'|'purchase'|'debt'|'investment'|'other'; color: string; icon: string; notes?: string; }
export interface Debt { id: string; name: string; balance: number; originalBalance: number; interestRate: number; minimumPayment: number; dueDay: number; type: 'credit_card'|'student_loan'|'car_loan'|'mortgage'|'personal'|'other'; }

export interface MonthSummary { month: string; label: string; income: number; expenses: number; net: number; savingsRate: number; transactionCount: number; topCategory: CategoryName|null; }
export interface CategorySummary { category: CategoryName; total: number; count: number; percentage: number; color: string; icon: string; }
export interface HealthScore { overall: number; breakdown: { savingsRate: number; budgetAdherence: number; debtToIncome: number; emergencyFund: number; consistency: number; }; grade: 'A'|'B'|'C'|'D'|'F'; insights: string[]; }

export type Page = 'dashboard'|'transactions'|'budget'|'analytics'|'timeline'|'goals'|'debt'|'ai';
export type TimeRange = '1M'|'3M'|'6M'|'1Y'|'ALL';
export type Theme = 'dark'|'light';
export interface ChatMessage { id: string; role: 'user'|'assistant'; content: string; timestamp: Date; isLoading?: boolean; }
export interface FilterState { search: string; category: CategoryName|'All'; type: TransactionType|'All'; dateFrom: string; dateTo: string; }
