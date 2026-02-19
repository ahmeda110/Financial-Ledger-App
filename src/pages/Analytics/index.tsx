import React, { useMemo, useState } from 'react';
import { useStore } from '@/store';
import { buildMonthSummaries, buildCategorySummaries, fmt } from '@/utils/finance';
import { Card, StatCard, SectionHeader, ProgressBar, TabBar, v } from '@/components/ui';
import { IncomeExpenseBar, SavingsRateLine, NetWorthLine } from '@/components/charts';
import type { TimeRange } from '@/types';

export const Analytics: React.FC = () => {
  const { transactions, goals, debts } = useStore();
  const [range, setRange] = useState<TimeRange>('6M');

  const allMonths = useMemo(() => buildMonthSummaries(transactions), [transactions]);

  const filtered = useMemo(() => {
    const n = range === '1M' ? 1 : range === '3M' ? 3 : range === '6M' ? 6 : range === '1Y' ? 12 : 999;
    return allMonths.slice(-n);
  }, [allMonths, range]);

  const barData = filtered.map(m => ({ label: m.label, income: m.income, expenses: m.expenses }));

  let running = 5000;
  const nwData = filtered.map(m => ({ label: m.label, nw: (running += m.net) }));

  const totalIncome   = filtered.reduce((s, m) => s + m.income, 0);
  const totalExpenses = filtered.reduce((s, m) => s + m.expenses, 0);
  const avgMonthlyNet = filtered.length ? (totalIncome - totalExpenses) / filtered.length : 0;

  const catSums = useMemo(() => buildCategorySummaries(
    transactions.filter(t => filtered.some(m => m.month === t.date.slice(0, 7)))
  ), [transactions, filtered]);

  return (
    <div className="animate-fade" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

      {/* Controls */}
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <TabBar options={['1M','3M','6M','1Y','ALL']} value={range} onChange={v => setRange(v as TimeRange)} />
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
        <StatCard label="Total Income"   value={fmt(totalIncome,true)}   color={v('accent')} accent={v('accent')} />
        <StatCard label="Total Expenses" value={fmt(totalExpenses,true)}  color={v('red')}    accent={v('red')}   />
        <StatCard label="Avg Monthly Net" value={fmt(avgMonthlyNet,true)} color={avgMonthlyNet >= 0 ? v('accent') : v('red')} accent={v('accent')} />
      </div>

      {/* Income vs Expenses */}
      <Card>
        <SectionHeader label="Income vs Expenses" />
        <IncomeExpenseBar data={barData} height={240} />
      </Card>

      {/* Net Worth */}
      <Card>
        <SectionHeader label="Net Worth Trajectory" />
        <NetWorthLine data={nwData} height={200} />
      </Card>

      {/* Savings Rate */}
      <Card>
        <SectionHeader label="Savings Rate Trend" />
        <SavingsRateLine data={filtered.map(m => ({ label: m.label, savingsRate: m.savingsRate }))} height={160} />
      </Card>

      {/* Top Categories */}
      <Card>
        <SectionHeader label="Top Spending Categories" mono />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
          {catSums.slice(0, 8).map((c, i) => (
            <div key={c.category} style={{ display: 'grid', gridTemplateColumns: '20px 120px 1fr auto auto', gap: 12, alignItems: 'center' }}>
              <span style={{ fontSize: 10, fontFamily: v('font-mono'), color: v('text-3'), fontWeight: 700 }}>#{i+1}</span>
              <span style={{ fontSize: 13 }}>{c.icon} {c.category}</span>
              <ProgressBar value={c.percentage} color={c.color} height={4} animated />
              <span className="num" style={{ fontSize: 12, color: v('text-2'), minWidth: 42, textAlign: 'right' }}>{c.percentage.toFixed(0)}%</span>
              <span className="num" style={{ fontSize: 13, fontWeight: 600, minWidth: 75, textAlign: 'right' }}>{fmt(c.total,true)}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Monthly Summary Table */}
      <Card style={{ padding: 0 }}>
        <div style={{ padding: '14px 20px', borderBottom: `1px solid ${v('border')}` }}>
          <SectionHeader label="Monthly Breakdown" mono />
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${v('border')}` }}>
                {['Month','Income','Expenses','Net','Savings Rate','Txns'].map(h => (
                  <th key={h} style={{ padding: '9px 20px', textAlign: h === 'Month' ? 'left' : 'right', fontSize: 10, fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: v('text-3'), fontFamily: v('font-mono'), whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...filtered].reverse().map(m => (
                <tr key={m.month} style={{ borderBottom: `1px solid ${v('border')}` }}
                  onMouseEnter={e => (e.currentTarget.style.background = v('surface-2'))}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                  <td style={{ padding: '10px 20px', fontFamily: v('font-mono'), fontWeight: 600, fontSize: 12 }}>{m.label}</td>
                  <td className="num" style={{ padding: '10px 20px', textAlign: 'right', color: v('accent') }}>{fmt(m.income)}</td>
                  <td className="num" style={{ padding: '10px 20px', textAlign: 'right', color: v('red') }}>{fmt(m.expenses)}</td>
                  <td className="num" style={{ padding: '10px 20px', textAlign: 'right', color: m.net >= 0 ? v('accent') : v('red'), fontWeight: 600 }}>{m.net >= 0 ? '+' : ''}{fmt(m.net)}</td>
                  <td className="num" style={{ padding: '10px 20px', textAlign: 'right', color: m.savingsRate >= 20 ? v('accent') : m.savingsRate >= 10 ? v('yellow') : v('red') }}>{m.savingsRate.toFixed(1)}%</td>
                  <td className="num" style={{ padding: '10px 20px', textAlign: 'right', color: v('text-2') }}>{m.transactionCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
