import React, { useMemo } from 'react';
import { format } from 'date-fns';
import { TrendingUp, TrendingDown, Wallet, ShieldCheck, ChevronRight, Trash2 } from 'lucide-react';
import { useStore } from '@/store';
import { buildMonthSummaries, buildCategorySummaries, buildDailySummaries, calcHealthScore, getNetWorth, fmt, fmtDate, monthKey } from '@/utils/finance';
import { getCategoryMeta } from '@/utils/constants';
import { Card, StatCard, SectionHeader, ProgressBar, Badge, Btn, v } from '@/components/ui';
import { CashFlowChart, CategoryPie } from '@/components/charts';
import { WealthOrb } from '@/components/three/WealthOrb';
import type { Transaction } from '@/types';

const TxnRow: React.FC<{ txn: Transaction; onDelete?: (id:string)=>void }> = ({ txn, onDelete }) => {
  const meta = getCategoryMeta(txn.category);
  return (
    <div style={{
      display:'grid', gridTemplateColumns:'32px 1fr auto auto 28px',
      alignItems:'center', gap:10, padding:'9px 10px',
      borderRadius:v('radius'), transition:`background var(--trans)`, cursor:'default',
    }}
      onMouseEnter={e=>(e.currentTarget.style.background=v('surface-2'))}
      onMouseLeave={e=>(e.currentTarget.style.background='transparent')}>
      <div style={{ width:32, height:32, borderRadius:9, background:v('surface-3'), display:'flex', alignItems:'center', justifyContent:'center', fontSize:14, flexShrink:0, fontFamily:v('font-mono') }}>{meta.icon}</div>
      <div>
        <div style={{ fontSize:13, fontWeight:500 }}>{txn.description}</div>
        <div style={{ fontSize:10, color:v('text-3'), marginTop:1, fontFamily:v('font-mono'), letterSpacing:'0.5px' }}>{txn.category}</div>
      </div>
      <div className="num" style={{ fontSize:13, fontWeight:600, color: txn.type==='income'?v('accent'):v('text') }}>
        {txn.type==='income'?'+':''}{fmt(txn.amount)}
      </div>
      <div className="num" style={{ fontSize:10, color:v('text-3'), textAlign:'right', minWidth:40 }}>{fmtDate(txn.date)}</div>
      {onDelete && (
        <button onClick={()=>onDelete(txn.id)} style={{ background:'none', border:'none', color:v('text-3'), cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', borderRadius:4, padding:4, transition:`all var(--trans)` }}
          onMouseEnter={e=>{(e.currentTarget as HTMLButtonElement).style.color=v('red');(e.currentTarget as HTMLButtonElement).style.background=v('red-glow');}}
          onMouseLeave={e=>{(e.currentTarget as HTMLButtonElement).style.color=v('text-3');(e.currentTarget as HTMLButtonElement).style.background='none';}}>
          <Trash2 size={12}/>
        </button>
      )}
    </div>
  );
};

export const Dashboard: React.FC = () => {
  const { transactions, goals, debts, budgets, deleteTransaction, setActivePage } = useStore();
  const mk = format(new Date(),'yyyy-MM');
  const monthTxns  = useMemo(()=>transactions.filter(t=>monthKey(t.date)===mk),[transactions,mk]);
  const income     = useMemo(()=>monthTxns.filter(t=>t.type==='income').reduce((s,t)=>s+t.amount,0),[monthTxns]);
  const expenses   = useMemo(()=>monthTxns.filter(t=>t.type==='expense').reduce((s,t)=>s+Math.abs(t.amount),0),[monthTxns]);
  const balance    = income - expenses;
  const sr         = income>0?((balance/income)*100):0;
  const catSums    = useMemo(()=>buildCategorySummaries(monthTxns),[monthTxns]);
  const dailyData  = useMemo(()=>buildDailySummaries(transactions,mk),[transactions,mk]);
  const recent     = useMemo(()=>[...transactions].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,8),[transactions]);
  const health     = useMemo(()=>calcHealthScore(transactions,budgets,goals,debts),[transactions,budgets,goals,debts]);
  const nw         = useMemo(()=>getNetWorth(goals,debts),[goals,debts]);
  const allMonths  = useMemo(()=>buildMonthSummaries(transactions),[transactions]);

  let runningNW = 5000;
  const nwTrend = allMonths.slice(-6).map(m=>({ ...m, nw:(runningNW+=m.net) }));

  const gradeColor = health.grade==='A'||health.grade==='B' ? v('accent') : health.grade==='C' ? v('yellow') : v('red');

  return (
    <div className="stagger" style={{ display:'flex', flexDirection:'column', gap:20 }}>

      {/* ── Hero: Orb + Health + Net Worth ── */}
      <Card glass style={{ padding:0, overflow:'hidden', border:`1px solid ${v('border-2')}` }}>
        <div style={{ display:'grid', gridTemplateColumns:'auto 1fr 1fr', alignItems:'center', gap:0 }}>

          {/* Orb */}
          <div style={{
            display:'flex', alignItems:'center', justifyContent:'center',
            padding:'20px 10px 20px 24px',
            borderRight:`1px solid ${v('border')}`,
          }}>
            <WealthOrb value={health.overall} size={180}/>
          </div>

          {/* Health Score */}
          <div style={{ padding:'24px 24px', borderRight:`1px solid ${v('border')}` }}>
            <div style={{ fontSize:10, fontFamily:v('font-mono'), letterSpacing:'2.5px', color:v('text-3'), textTransform:'uppercase', marginBottom:10 }}>Financial Health</div>
            <div style={{ display:'flex', alignItems:'baseline', gap:10, marginBottom:12 }}>
              <span style={{ fontFamily:v('font-display'), fontSize:64, lineHeight:1, color:gradeColor, letterSpacing:'2px' }}>{health.overall}</span>
              <span style={{ fontFamily:v('font-display'), fontSize:32, color:gradeColor, opacity:.5 }}>/100</span>
              <div style={{ marginLeft:'auto', fontSize:40, fontFamily:v('font-display'), color:gradeColor, letterSpacing:'2px' }}>{health.grade}</div>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:14 }}>
              {Object.entries(health.breakdown).slice(0,3).map(([k,score])=>(
                <div key={k}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4, fontSize:11, color:v('text-2'), fontFamily:v('font-mono') }}>
                    <span>{k.replace(/([A-Z])/g,' $1').toUpperCase()}</span>
                    <span style={{ color:score>=70?v('accent'):score>=50?v('yellow'):v('red') }}>{score.toFixed(0)}</span>
                  </div>
                  <ProgressBar value={score} color={score>=70?v('accent'):score>=50?v('yellow'):v('red')} height={3}/>
                </div>
              ))}
            </div>
            <div style={{ fontSize:12, color:v('text-2'), fontFamily:v('font-mono'), padding:'8px 12px', background:v('surface-3'), borderRadius:v('radius-sm'), borderLeft:`2px solid ${gradeColor}` }}>
              {health.insights[0]}
            </div>
          </div>

          {/* Net Worth */}
          <div style={{ padding:'24px 24px' }}>
            <div style={{ fontSize:10, fontFamily:v('font-mono'), letterSpacing:'2.5px', color:v('text-3'), textTransform:'uppercase', marginBottom:10 }}>Net Worth</div>
            <div className="num" style={{ fontFamily:v('font-display'), fontSize:42, letterSpacing:'2px', color: nw.netWorth>=0?v('accent'):v('red'), marginBottom:14 }}>
              {fmt(nw.netWorth, true)}
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              {[
                { label:'Assets',      val:nw.assets,      color:v('accent') },
                { label:'Liabilities', val:-nw.liabilities, color:v('red')   },
              ].map(i=>(
                <div key={i.label} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'6px 10px', background:v('surface-3'), borderRadius:v('radius-sm') }}>
                  <span style={{ fontSize:11, color:v('text-2'), fontFamily:v('font-mono'), letterSpacing:'1px' }}>{i.label.toUpperCase()}</span>
                  <span className="num" style={{ fontSize:13, color:i.color, fontWeight:600 }}>{fmt(i.val,true)}</span>
                </div>
              ))}
            </div>
            <Btn variant="accent-ghost" size="sm" onClick={()=>setActivePage('ai')} style={{ width:'100%', marginTop:14, letterSpacing:'1px' }}>
              ASK AI ADVISOR →
            </Btn>
          </div>
        </div>
      </Card>

      {/* ── Stat Cards ── */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14 }}>
        <StatCard label="Net Balance"  value={fmt(balance)}          sub={balance>=0?'Positive flow':'Spending exceeds income'} color={balance>=0?v('accent'):v('red')} accent={balance>=0?v('accent'):v('red')} trend={balance>=0?'up':'down'} icon={<Wallet size={16} style={{color:balance>=0?v('accent'):v('red')}}/>}/>
        <StatCard label="Income"       value={fmt(income)}           sub={`${monthTxns.filter(t=>t.type==='income').length} sources`}   color={v('accent')} accent={v('accent')} trend="up"  icon={<TrendingUp size={16} style={{color:v('accent')}}/>}/>
        <StatCard label="Expenses"     value={fmt(expenses)}         sub={`${monthTxns.filter(t=>t.type==='expense').length} transactions`} color={v('text')} accent={v('red')} trend="down" icon={<TrendingDown size={16} style={{color:v('red')}}/>}/>
        <StatCard label="Savings Rate" value={`${sr.toFixed(1)}%`}  sub={sr>=20?'On target ↑':'Below 20% target'} color={sr>=20?v('accent'):v('yellow')} accent={v('accent')} icon={<ShieldCheck size={16} style={{color:sr>=20?v('accent'):v('yellow')}}/>}/>
      </div>

      {/* ── Charts Row ── */}
      <div style={{ display:'grid', gridTemplateColumns:'1.7fr 1fr', gap:16 }}>
        <Card>
          <SectionHeader label={`Cash Flow — ${format(new Date(),'MMMM yyyy')}`}/>
          <CashFlowChart data={dailyData}/>
        </Card>
        <Card>
          <SectionHeader label="Spending Breakdown"/>
          <CategoryPie data={catSums}/>
          <div style={{ display:'flex', flexDirection:'column', gap:5, marginTop:8 }}>
            {catSums.slice(0,4).map(c=>(
              <div key={c.category} style={{ display:'flex', alignItems:'center', gap:8 }}>
                <div style={{ width:7, height:7, borderRadius:'50%', background:c.color, flexShrink:0 }}/>
                <span style={{ fontSize:12, color:v('text-2'), flex:1 }}>{c.category}</span>
                <span className="num" style={{ fontSize:11, color:v('text-3') }}>{c.percentage.toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* ── Goals Preview + Recent Transactions ── */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1.4fr', gap:16 }}>
        <Card>
          <SectionHeader label="Goals" action={<Btn variant="ghost" size="xs" onClick={()=>setActivePage('goals')}>VIEW ALL <ChevronRight size={11}/></Btn>}/>
          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            {goals.slice(0,3).map(g=>(
              <div key={g.id}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:7 }}>
                  <span style={{ fontSize:13 }}>{g.icon} {g.name}</span>
                  <span className="num" style={{ fontSize:11, color:v('text-2') }}>{fmt(g.currentAmount,true)}<span style={{color:v('text-3')}}> / {fmt(g.targetAmount,true)}</span></span>
                </div>
                <ProgressBar value={(g.currentAmount/g.targetAmount)*100} color={g.color}/>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <SectionHeader label="Recent Transactions" action={<Btn variant="ghost" size="xs" onClick={()=>setActivePage('transactions')}>VIEW ALL <ChevronRight size={11}/></Btn>}/>
          {recent.map(t=><TxnRow key={t.id} txn={t} onDelete={deleteTransaction}/>)}
        </Card>
      </div>

      {/* ── Net Worth Trend sparkline ── */}
      <Card>
        <SectionHeader label="Net Worth Trajectory — Last 6 Months" mono/>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(6,1fr)', gap:10 }}>
          {nwTrend.map(m=>(
            <div key={m.month} style={{ textAlign:'center', padding:'10px 8px', background:v('surface-2'), borderRadius:v('radius-lg'), border:`1px solid ${v('border')}` }}>
              <div style={{ fontSize:10, fontFamily:v('font-mono'), color:v('text-3'), letterSpacing:'1px', marginBottom:6 }}>{m.label.split(' ')[0].toUpperCase()}</div>
              <div className="num" style={{ fontSize:13, fontWeight:600, color:m.net>=0?v('accent'):v('red') }}>
                {m.net>=0?'+':''}{fmt(m.net,true)}
              </div>
              <Badge variant={m.savingsRate>=20?'success':m.savingsRate>=10?'warning':'danger'} dot>{m.savingsRate.toFixed(0)}%</Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
