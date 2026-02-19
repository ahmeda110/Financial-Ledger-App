import type { Category, Transaction, Budget, Goal, Debt, RecurringTransaction } from '@/types';

export const CATEGORIES: Category[] = [
  { name:'Housing',       icon:'⌂', color:'#818cf8', defaultBudget:1800, type:'expense' },
  { name:'Food',          icon:'◈', color:'#34d399', defaultBudget:400,  type:'expense' },
  { name:'Transport',     icon:'◎', color:'#fbbf24', defaultBudget:200,  type:'expense' },
  { name:'Health',        icon:'✦', color:'#f472b6', defaultBudget:150,  type:'expense' },
  { name:'Entertainment', icon:'◐', color:'#fb923c', defaultBudget:100,  type:'expense' },
  { name:'Shopping',      icon:'◇', color:'#60a5fa', defaultBudget:250,  type:'expense' },
  { name:'Utilities',     icon:'⚡', color:'#22d3ee', defaultBudget:150,  type:'expense' },
  { name:'Education',     icon:'◉', color:'#c084fc', defaultBudget:100,  type:'expense' },
  { name:'Debt',          icon:'⊖', color:'#f87171', defaultBudget:300,  type:'expense' },
  { name:'Savings',       icon:'◈', color:'#00ff87', defaultBudget:500,  type:'expense' },
  { name:'Investments',   icon:'↗', color:'#00ff87', defaultBudget:200,  type:'expense' },
  { name:'Income',        icon:'↙', color:'#00ff87', defaultBudget:0,    type:'income'  },
  { name:'Freelance',     icon:'◈', color:'#818cf8', defaultBudget:0,    type:'income'  },
  { name:'Other',         icon:'○', color:'#64748b', defaultBudget:100,  type:'both'    },
];

export const getCategoryMeta = (name: string): Category =>
  CATEGORIES.find(c => c.name === name) ?? CATEGORIES[CATEGORIES.length - 1];

const tx = (id:string, date:string, desc:string, cat:Transaction['category'], amt:number): Transaction => ({
  id, date, description:desc, category:cat, amount:amt, type: amt>0?'income':'expense',
});

export const SEED_TRANSACTIONS: Transaction[] = [
  tx('f01','2026-02-01','Monthly Rent','Housing',-1800),
  tx('f02','2026-02-01','Salary Deposit','Income',5400),
  tx('f03','2026-02-02','Whole Foods','Food',-148),
  tx('f04','2026-02-04','Uber Ride','Transport',-22),
  tx('f05','2026-02-05','Netflix','Entertainment',-16),
  tx('f06','2026-02-06','Freelance Invoice #12','Freelance',980),
  tx('f07','2026-02-07','Gym Membership','Health',-55),
  tx('f08','2026-02-08','Amazon Order','Shopping',-89),
  tx('f09','2026-02-09','VISA Payment','Debt',-200),
  tx('f10','2026-02-10','Savings Transfer','Savings',-600),
  tx('f11','2026-02-11','ETF Purchase','Investments',-300),
  tx('f12','2026-02-12','Date Night','Food',-78),
  tx('f13','2026-02-13','Gas Station','Transport',-62),
  tx('f14','2026-02-14','Electric Bill','Utilities',-112),
  tx('f15','2026-02-15','Udemy Course','Education',-49),
  tx('f16','2026-02-17','Blue Bottle Coffee','Food',-26),
  tx('f17','2026-02-18','Pharmacy','Health',-34),
  tx('f18','2026-02-19','Spotify','Entertainment',-11),
  tx('f19','2026-02-20','Target Run','Shopping',-112),
  tx('j01','2026-01-01','Monthly Rent','Housing',-1800),
  tx('j02','2026-01-02','Salary Deposit','Income',5400),
  tx('j03','2026-01-05','Trader Joes','Food',-118),
  tx('j04','2026-01-07','Spotify','Entertainment',-11),
  tx('j05','2026-01-08','Freelance Invoice #11','Freelance',1200),
  tx('j06','2026-01-09','VISA Payment','Debt',-200),
  tx('j07','2026-01-10','Dentist','Health',-180),
  tx('j08','2026-01-12','Metro Pass','Transport',-90),
  tx('j09','2026-01-15','Savings Transfer','Savings',-600),
  tx('j10','2026-01-18','Target','Shopping',-145),
  tx('j11','2026-01-20','Restaurant','Food',-92),
  tx('j12','2026-01-22','Electric Bill','Utilities',-108),
  tx('j13','2026-01-25','Steam Games','Entertainment',-60),
  tx('j14','2026-01-26','ETF Purchase','Investments',-300),
  tx('j15','2026-01-28','Uber Eats','Food',-38),
  tx('d01','2025-12-01','Monthly Rent','Housing',-1800),
  tx('d02','2025-12-02','Salary Deposit','Income',5400),
  tx('d03','2025-12-03','Year-end Bonus','Income',2000),
  tx('d04','2025-12-05','Holiday Shopping','Shopping',-420),
  tx('d05','2025-12-08','Grocery Run','Food',-165),
  tx('d06','2025-12-10','VISA Payment','Debt',-200),
  tx('d07','2025-12-12','Flight Tickets','Transport',-480),
  tx('d08','2025-12-15','Savings Transfer','Savings',-800),
  tx('d09','2025-12-20','Holiday Dinners','Food',-210),
  tx('d10','2025-12-22','Electric Bill','Utilities',-130),
  tx('d11','2025-12-28','Gym Membership','Health',-55),
  tx('d12','2025-12-30','ETF Purchase','Investments',-300),
  tx('n01','2025-11-01','Monthly Rent','Housing',-1800),
  tx('n02','2025-11-02','Salary Deposit','Income',5400),
  tx('n03','2025-11-03','Grocery Run','Food',-135),
  tx('n04','2025-11-07','Freelance Invoice #10','Freelance',750),
  tx('n05','2025-11-10','Car Insurance','Transport',-180),
  tx('n06','2025-11-11','VISA Payment','Debt',-200),
  tx('n07','2025-11-14','Black Friday Haul','Shopping',-320),
  tx('n08','2025-11-18','Savings Transfer','Savings',-500),
  tx('n09','2025-11-22','Restaurants','Food',-88),
  tx('n10','2025-11-25','Electric Bill','Utilities',-105),
  tx('n11','2025-11-29','ETF Purchase','Investments',-300),
  tx('o01','2025-10-01','Monthly Rent','Housing',-1800),
  tx('o02','2025-10-02','Salary Deposit','Income',5400),
  tx('o03','2025-10-04','Grocery Run','Food',-128),
  tx('o04','2025-10-08','Freelance Invoice #9','Freelance',1100),
  tx('o05','2025-10-10','Gas Station','Transport',-55),
  tx('o06','2025-10-12','VISA Payment','Debt',-200),
  tx('o07','2025-10-15','Savings Transfer','Savings',-600),
  tx('o08','2025-10-18','Fall Clothing','Shopping',-195),
  tx('o09','2025-10-22','Restaurant','Food',-72),
  tx('o10','2025-10-25','Electric Bill','Utilities',-102),
  tx('o11','2025-10-28','Udemy Course','Education',-99),
  tx('o12','2025-10-30','ETF Purchase','Investments',-300),
  tx('s01','2025-09-01','Monthly Rent','Housing',-1800),
  tx('s02','2025-09-02','Salary Deposit','Income',5400),
  tx('s03','2025-09-05','Grocery Run','Food',-140),
  tx('s04','2025-09-09','Metro Pass','Transport',-90),
  tx('s05','2025-09-12','Gym Membership','Health',-55),
  tx('s06','2025-09-14','VISA Payment','Debt',-200),
  tx('s07','2025-09-15','Savings Transfer','Savings',-500),
  tx('s08','2025-09-18','Amazon Order','Shopping',-112),
  tx('s09','2025-09-22','Restaurant','Food',-65),
  tx('s10','2025-09-25','Electric Bill','Utilities',-98),
  tx('s11','2025-09-28','Netflix','Entertainment',-16),
  tx('s12','2025-09-30','ETF Purchase','Investments',-300),
];

export const DEFAULT_BUDGETS: Budget[] = CATEGORIES
  .filter(c => c.type !== 'income' && c.defaultBudget > 0)
  .map(c => ({ category: c.name, limit: c.defaultBudget, period: 'monthly' as const, rollover: false }));

export const SEED_GOALS: Goal[] = [
  { id:'g1', name:'Emergency Fund', targetAmount:15000, currentAmount:8400, deadline:'2026-12-31', category:'emergency', color:'#00ff87', icon:'🛡' },
  { id:'g2', name:'Japan Trip',     targetAmount:4500,  currentAmount:1200, deadline:'2026-08-01', category:'vacation',  color:'#fb923c', icon:'✈' },
  { id:'g3', name:'New Laptop',     targetAmount:2200,  currentAmount:900,  deadline:'2026-04-01', category:'purchase',  color:'#60a5fa', icon:'◻' },
];

export const SEED_DEBTS: Debt[] = [
  { id:'d1', name:'Visa Credit Card', balance:3400, originalBalance:5000, interestRate:19.99, minimumPayment:85,  dueDay:15, type:'credit_card'  },
  { id:'d2', name:'Student Loan',     balance:18200,originalBalance:25000,interestRate:4.5,   minimumPayment:280, dueDay:1,  type:'student_loan' },
];

export const SEED_RECURRING: RecurringTransaction[] = [
  { id:'r1', description:'Monthly Rent',   category:'Housing',       amount:-1800, type:'expense', frequency:'monthly', nextDate:'2026-03-01', active:true  },
  { id:'r2', description:'Salary',         category:'Income',        amount:5400,  type:'income',  frequency:'monthly', nextDate:'2026-03-02', active:true  },
  { id:'r3', description:'Netflix',        category:'Entertainment', amount:-16,   type:'expense', frequency:'monthly', nextDate:'2026-03-05', active:true  },
  { id:'r4', description:'Spotify',        category:'Entertainment', amount:-11,   type:'expense', frequency:'monthly', nextDate:'2026-03-07', active:true  },
  { id:'r5', description:'Gym Membership', category:'Health',        amount:-55,   type:'expense', frequency:'monthly', nextDate:'2026-03-07', active:true  },
];
