import React, { useMemo, useState } from 'react';
import { Search, Plus, Trash2 } from 'lucide-react';
import { useStore } from '@/store';
import { CATEGORIES } from '@/utils/constants';
import { getCategoryMeta } from '@/utils/constants';
import { fmt, fmtDate } from '@/utils/finance';
import { Card, Btn, Input, Select, Badge, EmptyState, v } from '@/components/ui';
import type { CategoryName, Transaction } from '@/types';

const TxnRow: React.FC<{ txn: Transaction; onDelete: (id:string)=>void }> = ({ txn, onDelete }) => {
  const meta = getCategoryMeta(txn.category);
  return (
    <div style={{
      display:'grid', gridTemplateColumns:'36px 1fr auto auto 28px',
      alignItems:'center', gap:12, padding:'10px 12px',
      borderRadius:v('radius'), transition:`background var(--trans)`,
    }}
      onMouseEnter={e=>(e.currentTarget.style.background=v('surface-2'))}
      onMouseLeave={e=>(e.currentTarget.style.background='transparent')}>
      <div style={{ width:36, height:36, borderRadius:10, background:v('surface-3'), display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, flexShrink:0 }}>{meta.icon}</div>
      <div>
        <div style={{ fontSize:13, fontWeight:500 }}>{txn.description}</div>
        <div style={{ fontSize:11, color:v('text-3'), marginTop:1, display:'flex', gap:8, alignItems:'center' }}>
          <span style={{ fontFamily:v('font-mono'), letterSpacing:'0.5px' }}>{txn.category}</span>
          {txn.notes && <span>· {txn.notes}</span>}
        </div>
      </div>
      <div className="num" style={{ fontSize:14, fontWeight:600, color:txn.type==='income'?v('accent'):v('text'), textAlign:'right' }}>
        {txn.type==='income'?'+':'-'}{fmt(Math.abs(txn.amount))}
      </div>
      <div className="num" style={{ fontSize:11, color:v('text-3'), textAlign:'right', minWidth:45 }}>{fmtDate(txn.date)}</div>
      <button onClick={()=>onDelete(txn.id)} style={{ background:'none', border:'none', color:v('text-3'), cursor:'pointer', display:'flex', padding:4, borderRadius:4, transition:`all var(--trans)` }}
        onMouseEnter={e=>{(e.currentTarget as HTMLButtonElement).style.color=v('red');(e.currentTarget as HTMLButtonElement).style.background=v('red-glow');}}
        onMouseLeave={e=>{(e.currentTarget as HTMLButtonElement).style.color=v('text-3');(e.currentTarget as HTMLButtonElement).style.background='none';}}>
        <Trash2 size={13}/>
      </button>
    </div>
  );
};

export const Transactions: React.FC = () => {
  const { transactions, deleteTransaction, setShowAddModal } = useStore();
  const [search, setSearch]   = useState('');
  const [cat,    setCat]      = useState<CategoryName|'All'>('All');
  const [type,   setType]     = useState<'income'|'expense'|'All'>('All');
  const [sort,   setSort]     = useState<'date'|'amount'>('date');

  const filtered = useMemo(()=>[...transactions].filter(t=>{
    const ms = !search || t.description.toLowerCase().includes(search.toLowerCase()) || t.category.toLowerCase().includes(search.toLowerCase());
    return ms && (cat==='All'||t.category===cat) && (type==='All'||t.type===type);
  }).sort((a,b)=>sort==='date'?b.date.localeCompare(a.date):Math.abs(b.amount)-Math.abs(a.amount)),[transactions,search,cat,type,sort]);

  const net = filtered.reduce((s,t)=>s+t.amount,0);
  const hasFilter = search||cat!=='All'||type!=='All';

  return (
    <div className="animate-fade" style={{ display:'flex', flexDirection:'column', gap:14 }}>
      {/* Filter bar */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr auto auto auto auto', gap:10, alignItems:'end' }}>
        <div style={{ position:'relative' }}>
          <Search size={14} style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:v('text-3'), pointerEvents:'none' }}/>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search transactions…" style={{
            width:'100%', background:v('surface-2'), border:`1px solid ${v('border')}`,
            borderRadius:v('radius'), padding:'9px 12px 9px 34px', color:v('text'), fontSize:13,
            fontFamily:v('font'), outline:'none', transition:`border-color var(--trans)`,
          }}
            onFocus={e=>e.target.style.borderColor=v('accent')}
            onBlur={e=>e.target.style.borderColor=v('border')}
          />
        </div>
        <Select value={cat} onChange={e=>setCat(e.target.value as CategoryName|'All')} style={{width:'auto'}}>
          <option value="All">All Categories</option>
          {CATEGORIES.map(c=><option key={c.name}>{c.name}</option>)}
        </Select>
        <Select value={type} onChange={e=>setType(e.target.value as typeof type)} style={{width:'auto'}}>
          <option value="All">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </Select>
        <Select value={sort} onChange={e=>setSort(e.target.value as typeof sort)} style={{width:'auto'}}>
          <option value="date">By Date</option>
          <option value="amount">By Amount</option>
        </Select>
        <Btn onClick={()=>setShowAddModal(true)} size="sm"><Plus size={13}/> ADD</Btn>
      </div>

      {/* Summary */}
      <div style={{ display:'flex', alignItems:'center', gap:16, padding:'9px 14px', background:v('surface'), border:`1px solid ${v('border')}`, borderRadius:v('radius'), fontSize:13 }}>
        <span style={{ color:v('text-2') }}><strong className="num" style={{ color:v('text') }}>{filtered.length}</strong> transactions</span>
        <span className="num" style={{ color:net>=0?v('accent'):v('red') }}>{net>=0?'+':''}{fmt(net)}</span>
        {hasFilter && <button onClick={()=>{setSearch('');setCat('All');setType('All');}} style={{ marginLeft:'auto', background:'none', border:'none', color:v('accent'), fontSize:12, cursor:'pointer', fontFamily:v('font-mono') }}>CLEAR ✕</button>}
      </div>

      {/* Table */}
      <Card style={{ padding:0 }}>
        <div style={{ padding:'9px 16px', borderBottom:`1px solid ${v('border')}`, display:'grid', gridTemplateColumns:'36px 1fr auto auto 28px', gap:12, fontSize:9, fontWeight:700, textTransform:'uppercase', letterSpacing:'2px', color:v('text-3'), fontFamily:v('font-mono') }}>
          <div/><div>Description</div><div style={{textAlign:'right'}}>Amount</div><div style={{textAlign:'right'}}>Date</div><div/>
        </div>
        {filtered.length===0
          ? <EmptyState icon="◈" title="No transactions found" sub="Try adjusting your filters" action={<Btn size="sm" onClick={()=>setShowAddModal(true)}>Add Transaction</Btn>}/>
          : filtered.map(t=><TxnRow key={t.id} txn={t} onDelete={deleteTransaction}/>)
        }
      </Card>
    </div>
  );
};
