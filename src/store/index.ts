import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Transaction, Budget, Goal, Debt, RecurringTransaction, ChatMessage, Page, Theme, CategoryName } from '@/types';
import { SEED_TRANSACTIONS, DEFAULT_BUDGETS, SEED_GOALS, SEED_DEBTS, SEED_RECURRING } from '@/utils/constants';
import { generateId } from '@/utils/finance';

interface Store {
  transactions: Transaction[]; budgets: Budget[]; goals: Goal[];
  debts: Debt[]; recurring: RecurringTransaction[]; messages: ChatMessage[];
  activePage: Page; theme: Theme; sidebarOpen: boolean; showAddModal: boolean;
  addTransaction:(t:Omit<Transaction,'id'>)=>void;
  deleteTransaction:(id:string)=>void;
  updateTransaction:(id:string,u:Partial<Transaction>)=>void;
  updateBudget:(cat:CategoryName,limit:number)=>void;
  addGoal:(g:Omit<Goal,'id'>)=>void;
  updateGoal:(id:string,u:Partial<Goal>)=>void;
  deleteGoal:(id:string)=>void;
  contributeToGoal:(id:string,amt:number)=>void;
  addDebt:(d:Omit<Debt,'id'>)=>void;
  updateDebt:(id:string,u:Partial<Debt>)=>void;
  deleteDebt:(id:string)=>void;
  makePayment:(id:string,amt:number)=>void;
  toggleRecurring:(id:string)=>void;
  addMessage:(m:Omit<ChatMessage,'id'|'timestamp'>)=>string;
  updateMessage:(id:string,u:Partial<ChatMessage>)=>void;
  clearChat:()=>void;
  setActivePage:(p:Page)=>void;
  toggleTheme:()=>void;
  setSidebarOpen:(o:boolean)=>void;
  setShowAddModal:(s:boolean)=>void;
}

const WELCOME_MSG: Omit<ChatMessage,'id'|'timestamp'> = {
  role:'assistant',
  content:`✦ **Sage is online.** I have full access to your financial data.\n\nTry:\n- *"Where am I overspending?"*\n- *"How fast can I pay off my Visa?"*\n- *"Build me a plan to save $10k by December"*`
};

export const useStore = create<Store>()(persist((set)=>({
  transactions:SEED_TRANSACTIONS, budgets:DEFAULT_BUDGETS, goals:SEED_GOALS,
  debts:SEED_DEBTS, recurring:SEED_RECURRING,
  messages:[{...WELCOME_MSG,id:'welcome',timestamp:new Date()}],
  activePage:'dashboard', theme:'dark', sidebarOpen:false, showAddModal:false,

  addTransaction: t => set(s=>({transactions:[...s.transactions,{...t,id:generateId()}]})),
  deleteTransaction: id => set(s=>({transactions:s.transactions.filter(t=>t.id!==id)})),
  updateTransaction: (id,u) => set(s=>({transactions:s.transactions.map(t=>t.id===id?{...t,...u}:t)})),
  updateBudget: (cat,limit) => set(s=>({budgets:s.budgets.map(b=>b.category===cat?{...b,limit}:b)})),
  addGoal: g => set(s=>({goals:[...s.goals,{...g,id:generateId()}]})),
  updateGoal: (id,u) => set(s=>({goals:s.goals.map(g=>g.id===id?{...g,...u}:g)})),
  deleteGoal: id => set(s=>({goals:s.goals.filter(g=>g.id!==id)})),
  contributeToGoal: (id,amt) => set(s=>({goals:s.goals.map(g=>g.id===id?{...g,currentAmount:Math.min(g.currentAmount+amt,g.targetAmount)}:g)})),
  addDebt: d => set(s=>({debts:[...s.debts,{...d,id:generateId()}]})),
  updateDebt: (id,u) => set(s=>({debts:s.debts.map(d=>d.id===id?{...d,...u}:d)})),
  deleteDebt: id => set(s=>({debts:s.debts.filter(d=>d.id!==id)})),
  makePayment: (id,amt) => set(s=>({debts:s.debts.map(d=>d.id===id?{...d,balance:Math.max(0,d.balance-amt)}:d)})),
  toggleRecurring: id => set(s=>({recurring:s.recurring.map(r=>r.id===id?{...r,active:!r.active}:r)})),
  addMessage: m => { const id=generateId(); set(s=>({messages:[...s.messages,{...m,id,timestamp:new Date()}]})); return id; },
  updateMessage: (id,u) => set(s=>({messages:s.messages.map(m=>m.id===id?{...m,...u}:m)})),
  clearChat: () => set({messages:[{...WELCOME_MSG,id:'welcome',timestamp:new Date()}]}),
  setActivePage: p => set({activePage:p}),
  toggleTheme: () => set(s=>({theme:s.theme==='dark'?'light':'dark'})),
  setSidebarOpen: o => set({sidebarOpen:o}),
  setShowAddModal: s2 => set({showAddModal:s2}),
}),{
  name:'Finacial-Ledger-App',
  partialize:s=>({transactions:s.transactions,budgets:s.budgets,goals:s.goals,debts:s.debts,recurring:s.recurring,theme:s.theme})
}));
