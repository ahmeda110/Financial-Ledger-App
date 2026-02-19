import React, { useMemo, useState } from 'react';
import { format } from 'date-fns';
import { Pencil, Check } from 'lucide-react';
import { useStore } from '@/store';
import { getCategoryMeta } from '@/utils/constants';
import { monthKey, fmt, fmtDate } from '@/utils/finance';
import { Card, StatCard, SectionHeader, ProgressBar, Badge, v } from '@/components/ui';
import type { CategoryName } from '@/types';

export const Budget: React.FC = () => {
  const { transactions, budgets, updateBudget, recurring } = useStore();
  const mk = format(new Date(),'yyyy-MM');
  const [editing, setEditing] = useState<string|null>(null);
  const [editVal, setEditVal] = useState('');

  const monthTxns = useMemo(()=>transactions.filter(t=>monthKey(t.date)===mk),[transactions,mk]);

  const data = useMemo(()=>budgets.map(b=>{
    const spent = monthTxns.filter(t=>t.category===b.category&&t.type==='expense').reduce((s,t)=>s+Math.abs(t.amount),0);
    return { ...b, spent, pct:b.limit>0?(spent/b.limit)*100:0, remaining:b.limit-spent, meta:getCategoryMeta(b.category) };
  }).sort((a,b)=>b.pct-a.pct),[monthTxns,budgets]);

  const totalBudget = budgets.reduce((s,b)=>s+b.limit,0);
  const totalSpent  = data.reduce((s,b)=>s+b.spent,0);
  const overCount   = data.filter(b=>b.pct>=100).length;

  const commit = (cat: CategoryName) => {
    const val = parseFloat(editVal);
    if (!isNaN(val)&&val>0) updateBudget(cat,val);
    setEditing(null);
  };

  return (
    <div className="animate-fade" style={{ display:'flex', flexDirection:'column', gap:18 }}>
      {/* Summary */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14 }}>
        <StatCard label="Total Budget" value={fmt(totalBudget)} color={v('accent')} accent={v('accent')}/>
        <StatCard label="Total Spent"  value={fmt(totalSpent)}  color={totalSpent>totalBudget?v('red'):v('text')} accent={v('red')}/>
        <StatCard label="Over Budget"  value={`${overCount} categories`} color={overCount>0?v('red'):v('accent')} accent={overCount>0?v('red'):v('accent')}/>
      </div>

      {/* Master bar */}
      <Card style={{ border:`1px solid ${v('border-2')}` }}>
        <SectionHeader label={`Overall Budget — ${format(new Date(),'MMMM yyyy')}`} mono/>
        <ProgressBar value={(totalSpent/totalBudget)*100} color={v('accent')} height={8} label=""/>
        <div style={{ display:'flex', justifyContent:'space-between', marginTop:8, fontSize:12, color:v('text-2'), fontFamily:v('font-mono') }}>
          <span>{fmt(totalSpent)} SPENT</span>
          <span>{fmt(Math.max(0,totalBudget-totalSpent))} REMAINING</span>
        </div>
      </Card>

      {/* Category grid */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(270px,1fr))', gap:14 }}>
        {data.map(b=>(
          <Card key={b.category}
            style={{ border:`1px solid ${b.pct>=100?'rgba(255,69,96,0.4)':b.pct>=80?'rgba(245,158,11,0.3)':v('border')}`, transition:'border-color var(--trans)' }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:13 }}>
              <div style={{ display:'flex', alignItems:'center', gap:9 }}>
                <span style={{ fontSize:18, fontFamily:v('font-mono') }}>{b.meta.icon}</span>
                <span style={{ fontSize:13, fontWeight:600 }}>{b.category}</span>
              </div>
              {b.pct>=100 && <Badge variant="danger" dot>OVER</Badge>}
              {b.pct>=80&&b.pct<100 && <Badge variant="warning" dot>NEAR</Badge>}
            </div>
            <ProgressBar value={b.pct} color={b.meta.color}/>
            <div style={{ display:'flex', justifyContent:'space-between', marginTop:9, fontSize:12 }}>
              <span className="num" style={{ color:b.pct>=100?v('red'):v('text') }}>{fmt(b.spent)}</span>
              {editing===b.category ? (
                <div style={{ display:'flex', gap:5, alignItems:'center' }}>
                  <span style={{ color:v('text-2'), fontSize:11, fontFamily:v('font-mono') }}>$</span>
                  <input autoFocus value={editVal} onChange={e=>setEditVal(e.target.value)}
                    onBlur={()=>commit(b.category as CategoryName)}
                    onKeyDown={e=>e.key==='Enter'&&commit(b.category as CategoryName)}
                    style={{ width:72, background:v('surface-3'), border:`1px solid ${v('accent')}`, borderRadius:4, padding:'2px 7px', color:v('text'), fontSize:12, outline:'none', fontFamily:v('font-mono') }}/>
                  <Check size={12} style={{ color:v('accent'), cursor:'pointer' }} onClick={()=>commit(b.category as CategoryName)}/>
                </div>
              ) : (
                <button onClick={()=>{setEditing(b.category);setEditVal(b.limit.toString());}}
                  style={{ background:'none', border:'none', color:v('text-2'), fontSize:12, cursor:'pointer', fontFamily:v('font-mono'), display:'flex', alignItems:'center', gap:4 }}
                  onMouseEnter={e=>(e.currentTarget.style.color=v('accent'))}
                  onMouseLeave={e=>(e.currentTarget.style.color=v('text-2'))}>
                  {fmt(b.limit)} <Pencil size={10}/>
                </button>
              )}
            </div>
            <div style={{ fontSize:10, color:v('text-3'), marginTop:5, fontFamily:v('font-mono') }}>
              {b.pct>=100 ? `${fmt(Math.abs(b.remaining))} OVER LIMIT` : `${fmt(b.remaining)} LEFT · ${b.pct.toFixed(0)}% USED`}
            </div>
          </Card>
        ))}
      </div>

      {/* Recurring */}
      <Card>
        <SectionHeader label="Recurring Transactions" mono/>
        <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
          {recurring.map(r=>{
            const meta = getCategoryMeta(r.category);
            return (
              <div key={r.id} style={{ display:'grid', gridTemplateColumns:'30px 1fr auto auto', alignItems:'center', gap:12, padding:'9px 10px', borderRadius:v('radius'), transition:`background var(--trans)` }}
                onMouseEnter={e=>(e.currentTarget.style.background=v('surface-2'))}
                onMouseLeave={e=>(e.currentTarget.style.background='transparent')}>
                <span style={{ fontSize:16, fontFamily:v('font-mono') }}>{meta.icon}</span>
                <div>
                  <div style={{ fontSize:13, fontWeight:500 }}>{r.description}</div>
                  <div style={{ fontSize:10, color:v('text-3'), fontFamily:v('font-mono'), letterSpacing:'0.5px', marginTop:1 }}>{r.frequency.toUpperCase()} · NEXT {fmtDate(r.nextDate).toUpperCase()}</div>
                </div>
                <span className="num" style={{ fontSize:13, color:r.type==='income'?v('accent'):v('text'), fontWeight:600 }}>
                  {r.type==='income'?'+':'-'}{fmt(Math.abs(r.amount))}
                </span>
                <Badge variant={r.active?'success':'default'}>{r.active?'ACTIVE':'PAUSED'}</Badge>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
};
