import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { useStore } from '@/store';
import { buildMonthSummaries, fmt, fmtDate, monthKey } from '@/utils/finance';
import { getCategoryMeta } from '@/utils/constants';
import { Card, Badge, ProgressBar, TabBar, v } from '@/components/ui';
import type { Transaction } from '@/types';

const TxnMini: React.FC<{ t: Transaction }> = ({ t }) => {
  const meta = getCategoryMeta(t.category);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '28px 1fr auto auto', alignItems: 'center', gap: 10, padding: '7px 10px', borderRadius: v('radius-sm'), transition: `background var(--trans)` }}
      onMouseEnter={e => (e.currentTarget.style.background = v('surface-3'))}
      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
      <div style={{ width: 28, height: 28, borderRadius: 7, background: v('surface-4'), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>{meta.icon}</div>
      <span style={{ fontSize: 12 }}>{t.description}</span>
      <span className="num" style={{ fontSize: 12, color: t.type === 'income' ? v('accent') : v('text-2') }}>
        {t.type === 'income' ? '+' : '-'}{fmt(Math.abs(t.amount), true)}
      </span>
      <span style={{ fontSize: 10, color: v('text-3'), fontFamily: v('font-mono') }}>{fmtDate(t.date,'d')}</span>
    </div>
  );
};

export const Timeline: React.FC = () => {
  const { transactions } = useStore();
  const [view, setView] = useState<'month' | 'year'>('month');
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const months = useMemo(() => buildMonthSummaries(transactions), [transactions]);

  const toggle = (key: string) => {
    const s = new Set(expanded);
    s.has(key) ? s.delete(key) : s.add(key);
    setExpanded(s);
  };

  const byYear = useMemo(() => {
    const map = new Map<string, typeof months>();
    months.forEach(m => {
      const y = m.month.slice(0, 4);
      map.set(y, [...(map.get(y) ?? []), m]);
    });
    return [...map.entries()].sort(([a], [b]) => b.localeCompare(a));
  }, [months]);

  const monthTxns = (mk2: string) => transactions.filter(t => monthKey(t.date) === mk2);

  return (
    <div className="animate-fade" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <TabBar options={['month', 'year']} value={view} onChange={v2 => setView(v2 as 'month'|'year')} />
      </div>

      {view === 'month' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[...months].reverse().map(m => {
            const open = expanded.has(m.month);
            const txns = monthTxns(m.month);
            const pctSaved = Math.min(100, Math.max(0, m.savingsRate));
            return (
              <Card key={m.month} style={{ padding: 0, overflow: 'hidden' }}>
                {/* Header */}
                <button onClick={() => toggle(m.month)} style={{
                  width: '100%', display: 'grid', gridTemplateColumns: '140px 1fr 1fr 1fr 1fr 28px',
                  alignItems: 'center', gap: 16, padding: '14px 20px',
                  background: 'none', border: 'none', color: v('text'),
                  cursor: 'pointer', fontFamily: v('font'), textAlign: 'left',
                  borderBottom: open ? `1px solid ${v('border')}` : 'none',
                  transition: `background var(--trans)`,
                }}
                  onMouseEnter={e => (e.currentTarget.style.background = v('surface-2'))}
                  onMouseLeave={e => (e.currentTarget.style.background = 'none')}>
                  <span style={{ fontFamily: v('font-display'), fontSize: 18, letterSpacing: '2px' }}>{m.label.toUpperCase()}</span>
                  <div>
                    <div style={{ fontSize: 10, color: v('text-3'), fontFamily: v('font-mono'), letterSpacing: '1px', marginBottom: 3 }}>INCOME</div>
                    <span className="num" style={{ fontSize: 14, color: v('accent'), fontWeight: 600 }}>{fmt(m.income, true)}</span>
                  </div>
                  <div>
                    <div style={{ fontSize: 10, color: v('text-3'), fontFamily: v('font-mono'), letterSpacing: '1px', marginBottom: 3 }}>EXPENSES</div>
                    <span className="num" style={{ fontSize: 14, fontWeight: 600 }}>{fmt(m.expenses, true)}</span>
                  </div>
                  <div>
                    <div style={{ fontSize: 10, color: v('text-3'), fontFamily: v('font-mono'), letterSpacing: '1px', marginBottom: 3 }}>NET</div>
                    <span className="num" style={{ fontSize: 14, fontWeight: 600, color: m.net >= 0 ? v('accent') : v('red') }}>
                      {m.net >= 0 ? '+' : ''}{fmt(m.net, true)}
                    </span>
                  </div>
                  <div>
                    <div style={{ fontSize: 10, color: v('text-3'), fontFamily: v('font-mono'), letterSpacing: '1px', marginBottom: 5 }}>SAVINGS</div>
                    <ProgressBar value={pctSaved} height={5} color={m.savingsRate >= 20 ? v('accent') : m.savingsRate >= 10 ? v('yellow') : v('red')} animated={false} />
                    <div style={{ fontSize: 10, marginTop: 3, fontFamily: v('font-mono'), color: v('text-3') }}>{m.savingsRate.toFixed(0)}%</div>
                  </div>
                  {open ? <ChevronDown size={14} style={{ color: v('text-3') }} /> : <ChevronRight size={14} style={{ color: v('text-3') }} />}
                </button>

                {/* Expanded transactions */}
                {open && (
                  <div style={{ padding: '10px 14px', background: v('surface-2'), animation: 'slideUp .15s ease' }}>
                    <div style={{ fontSize: 10, fontFamily: v('font-mono'), color: v('text-3'), letterSpacing: '2px', padding: '0 10px 8px', textTransform: 'uppercase' }}>{txns.length} Transactions</div>
                    {txns.sort((a, b) => b.date.localeCompare(a.date)).map(t => <TxnMini key={t.id} t={t} />)}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {byYear.map(([year, yMonths]) => {
            const yIncome   = yMonths.reduce((s, m) => s + m.income, 0);
            const yExpenses = yMonths.reduce((s, m) => s + m.expenses, 0);
            const yNet      = yIncome - yExpenses;
            return (
              <div key={year}>
                {/* Year header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 14 }}>
                  <span style={{ fontFamily: v('font-display'), fontSize: 40, letterSpacing: '4px', color: v('text-3') }}>{year}</span>
                  <div style={{ flex: 1, height: 1, background: v('border') }} />
                  <div style={{ display: 'flex', gap: 20, fontSize: 13 }}>
                    <span className="num" style={{ color: v('accent') }}>{fmt(yIncome, true)}</span>
                    <span className="num" style={{ color: v('red') }}>−{fmt(yExpenses, true)}</span>
                    <span className="num" style={{ fontWeight: 700, color: yNet >= 0 ? v('accent') : v('red') }}>{yNet >= 0 ? '+' : ''}{fmt(yNet, true)}</span>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(160px,1fr))', gap: 10 }}>
                  {yMonths.map(m => (
                    <Card key={m.month} hover style={{ cursor: 'pointer', padding: 14 }} onClick={() => { setView('month'); toggle(m.month); }}>
                      <div style={{ fontFamily: v('font-mono'), fontSize: 11, color: v('text-3'), letterSpacing: '1.5px', marginBottom: 10 }}>{m.label.split(' ')[0].toUpperCase()}</div>
                      <div className="num" style={{ fontSize: 16, fontWeight: 700, color: m.net >= 0 ? v('accent') : v('red'), marginBottom: 6 }}>
                        {m.net >= 0 ? '+' : ''}{fmt(m.net, true)}
                      </div>
                      <ProgressBar value={Math.min(100, m.savingsRate)} height={3} animated={false} />
                      <div style={{ fontSize: 10, color: v('text-3'), fontFamily: v('font-mono'), marginTop: 5 }}>{m.transactionCount} txns</div>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
