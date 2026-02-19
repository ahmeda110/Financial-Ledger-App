import { format, parseISO, startOfMonth, endOfMonth } from 'date-fns';
import type { Transaction, MonthSummary, CategorySummary, HealthScore, Budget, Goal, Debt } from '@/types';
import { getCategoryMeta } from './constants';

export const fmt = (n: number, compact = false): string => {
  if (compact && Math.abs(n) >= 1000)
    return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',notation:'compact',maximumFractionDigits:1}).format(n);
  return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2}).format(n);
};
export const fmtShort = (n: number) => fmt(n, true);
export const fmtDate  = (d: string, f = 'MMM d') => format(parseISO(d), f);
export const monthKey = (d: string) => d.slice(0, 7);
export const monthLabel = (mk: string) => format(parseISO(`${mk}-01`), 'MMM yyyy');
export const generateId = () => `${Date.now()}-${Math.random().toString(36).slice(2,9)}`;

export const buildMonthSummaries = (txns: Transaction[]): MonthSummary[] => {
  const map = new Map<string, Transaction[]>();
  for (const t of txns) { const k = monthKey(t.date); map.set(k,[...(map.get(k)??[]),t]); }
  return [...map.entries()].sort(([a],[b])=>a.localeCompare(b)).map(([month,ts])=>{
    const income   = ts.filter(t=>t.type==='income').reduce((s,t)=>s+t.amount,0);
    const expenses = ts.filter(t=>t.type==='expense').reduce((s,t)=>s+Math.abs(t.amount),0);
    const catMap: Record<string,number> = {};
    ts.filter(t=>t.type==='expense').forEach(t=>{ catMap[t.category]=(catMap[t.category]??0)+Math.abs(t.amount); });
    const topCategory = Object.entries(catMap).sort(([,a],[,b])=>b-a)[0]?.[0] as Transaction['category']|undefined;
    return { month, label:monthLabel(month), income, expenses, net:income-expenses,
      savingsRate: income>0?((income-expenses)/income)*100:0,
      transactionCount:ts.length, topCategory:topCategory??null };
  });
};

export const buildCategorySummaries = (txns: Transaction[]): CategorySummary[] => {
  const expenses = txns.filter(t=>t.type==='expense');
  const total = expenses.reduce((s,t)=>s+Math.abs(t.amount),0);
  const map = new Map<string,{total:number;count:number}>();
  expenses.forEach(t=>{ const e=map.get(t.category)??{total:0,count:0}; map.set(t.category,{total:e.total+Math.abs(t.amount),count:e.count+1}); });
  return [...map.entries()].map(([cat,d])=>{ const m=getCategoryMeta(cat); return {category:cat as Transaction['category'],...d,percentage:total>0?(d.total/total)*100:0,color:m.color,icon:m.icon}; }).sort((a,b)=>b.total-a.total);
};

export const buildDailySummaries = (txns: Transaction[], mk: string) => {
  const start = startOfMonth(parseISO(`${mk}-01`));
  const end   = endOfMonth(start);
  return Array.from({length:end.getDate()},(_,i)=>{
    const d=new Date(start); d.setDate(i+1); const ds=format(d,'yyyy-MM-dd');
    const dt=txns.filter(t=>t.date===ds);
    return { date:ds, day:i+1,
      income:   dt.filter(t=>t.type==='income').reduce((s,t)=>s+t.amount,0),
      expenses: dt.filter(t=>t.type==='expense').reduce((s,t)=>s+Math.abs(t.amount),0) };
  });
};

export const calcHealthScore = (txns:Transaction[],budgets:Budget[],goals:Goal[],debts:Debt[]): HealthScore => {
  const months = buildMonthSummaries(txns);
  const recent = months.slice(-3);
  const avgSav = recent.length ? recent.reduce((s,m)=>s+m.savingsRate,0)/recent.length : 0;
  const savScore = Math.min(100,(avgSav/20)*100);
  const mk = format(new Date(),'yyyy-MM');
  const ctxns = txns.filter(t=>monthKey(t.date)===mk);
  const over = budgets.filter(b=>{ const sp=ctxns.filter(t=>t.category===b.category&&t.type==='expense').reduce((s,t)=>s+Math.abs(t.amount),0); return sp>b.limit; }).length;
  const budScore = budgets.length>0 ? Math.max(0,100-(over/budgets.length)*100) : 100;
  const avgInc = recent.length ? recent.reduce((s,m)=>s+m.income,0)/recent.length : 1;
  const minPay = debts.reduce((s,d)=>s+d.minimumPayment,0);
  const dti = avgInc>0 ? (minPay/avgInc)*100 : 100;
  const debtScore = Math.max(0,100-Math.max(0,dti-36)*2);
  const avgExp = recent.length ? recent.reduce((s,m)=>s+m.expenses,0)/recent.length : 1;
  const eg = goals.find(g=>g.category==='emergency');
  const emergMonths = eg ? eg.currentAmount/avgExp : 0;
  const emergScore = Math.min(100,(emergMonths/6)*100);
  const conScore = Math.min(100,(months.length/6)*100);
  const overall = Math.round(savScore*.3+budScore*.2+debtScore*.2+emergScore*.2+conScore*.1);
  const grade: HealthScore['grade'] = overall>=90?'A':overall>=75?'B':overall>=60?'C':overall>=50?'D':'F';
  const insights:string[]=[];
  if (avgSav<10) insights.push(`Savings rate ${avgSav.toFixed(1)}% — target 20%+`);
  if (dti>36) insights.push(`Debt-to-income ${dti.toFixed(0)}% — target <36%`);
  if (emergMonths<3) insights.push(`Emergency fund ${emergMonths.toFixed(1)} months — target 3–6`);
  if (budScore<60) insights.push('Multiple categories over budget this month');
  if (!insights.length) insights.push('Finances look strong — keep momentum going');
  return { overall, breakdown:{savingsRate:savScore,budgetAdherence:budScore,debtToIncome:debtScore,emergencyFund:emergScore,consistency:conScore}, grade, insights };
};

export const buildAIContext = (txns:Transaction[],budgets:Budget[],goals:Goal[],debts:Debt[]) => {
  const months = buildMonthSummaries(txns);
  const recent = months.slice(-3);
  const cats   = buildCategorySummaries(txns.filter(t=>monthKey(t.date)===format(new Date(),'yyyy-MM')));
  const health = calcHealthScore(txns,budgets,goals,debts);
  const avgI = recent.length?(recent.reduce((s,m)=>s+m.income,0)/recent.length).toFixed(0):'0';
  const avgE = recent.length?(recent.reduce((s,m)=>s+m.expenses,0)/recent.length).toFixed(0):'0';
  const avgS = recent.length?(recent.reduce((s,m)=>s+m.savingsRate,0)/recent.length).toFixed(1):'0';
  return `FINANCIAL DATA (${format(new Date(),'MMM yyyy')})\nHealth: ${health.overall}/100 (${health.grade}) — ${health.insights[0]}\nAvg/mo: income $${avgI}, expenses $${avgE}, savings ${avgS}%\nTop spending: ${cats.slice(0,5).map(c=>`${c.category} $${c.total.toFixed(0)}`).join(', ')}\nHistory: ${months.map(m=>`${m.label} net $${m.net.toFixed(0)}`).join(' | ')}\nGoals: ${goals.map(g=>`${g.name} ${((g.currentAmount/g.targetAmount)*100).toFixed(0)}%`).join(', ')}\nDebts: ${debts.map(d=>`${d.name} $${d.balance}@${d.interestRate}% min$${d.minimumPayment}`).join(', ')}`;
};

export const calcDebtPayoff = (debt:Debt) => {
  const {balance,interestRate,minimumPayment}=debt;
  const r=interestRate/100/12;
  if(r===0) return {months:Math.ceil(balance/minimumPayment),totalInterest:0};
  const m=Math.log(minimumPayment/(minimumPayment-balance*r))/Math.log(1+r);
  return {months:Math.ceil(m),totalInterest:Math.max(0,minimumPayment*m-balance)};
};

export const getNetWorth = (goals:Goal[],debts:Debt[]) => ({
  assets:      goals.reduce((s,g)=>s+g.currentAmount,0),
  liabilities: debts.reduce((s,d)=>s+d.balance,0),
  netWorth:    goals.reduce((s,g)=>s+g.currentAmount,0)-debts.reduce((s,d)=>s+d.balance,0),
});
