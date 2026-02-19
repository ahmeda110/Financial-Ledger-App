import React, { useState } from 'react';
import { X } from 'lucide-react';
import { format } from 'date-fns';
import { useStore } from '@/store';
import { CATEGORIES } from '@/utils/constants';
import { Btn, Input, Select, v } from '@/components/ui';
import type { CategoryName } from '@/types';

export const AddTransactionModal: React.FC = () => {
  const { showAddModal, setShowAddModal, addTransaction } = useStore();
  const [type, setType]     = useState<'expense'|'income'>('expense');
  const [desc, setDesc]     = useState('');
  const [amount, setAmount] = useState('');
  const [cat, setCat]       = useState<CategoryName>('Food');
  const [date, setDate]     = useState(format(new Date(),'yyyy-MM-dd'));
  const [notes, setNotes]   = useState('');
  const [error, setError]   = useState('');

  if (!showAddModal) return null;

  const cats = type==='income'
    ? CATEGORIES.filter(c=>c.type==='income'||c.type==='both')
    : CATEGORIES.filter(c=>c.type==='expense'||c.type==='both');

  const submit = () => {
    if (!desc.trim())       { setError('Description required'); return; }
    if (!amount||+amount<=0){ setError('Enter a valid amount'); return; }
    addTransaction({
      description:desc.trim(), category:cat, date,
      amount: type==='expense' ? -Math.abs(+amount) : Math.abs(+amount),
      type, notes:notes.trim()||undefined,
    });
    setShowAddModal(false);
    setDesc(''); setAmount(''); setNotes(''); setError('');
  };

  return (
    <div onClick={e=>e.target===e.currentTarget&&setShowAddModal(false)} style={{
      position:'fixed', inset:0,
      background:'rgba(0,0,0,0.85)', backdropFilter:'blur(8px)',
      display:'flex', alignItems:'center', justifyContent:'center',
      zIndex:500, padding:16, animation:'fadeIn .15s ease',
    }}>
      <div style={{
        background:v('surface'), border:`1px solid ${v('border-2')}`,
        borderRadius:v('radius-2xl'), padding:28,
        width:'100%', maxWidth:440,
        animation:'slideUp .2s cubic-bezier(0.22,1,0.36,1)',
        boxShadow:`${v('shadow-lg')}, 0 0 60px rgba(0,255,135,0.06)`,
      }}>
        {/* Header */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:22 }}>
          <div>
            <div style={{ fontFamily:v('font-display'), fontSize:22, letterSpacing:'2px' }}>ADD TRANSACTION</div>
            <div style={{ fontSize:12, fontFamily:v('font-mono'), color:v('text-3'), marginTop:2, letterSpacing:'1px' }}>RECORD INCOME OR EXPENSE</div>
          </div>
          <button onClick={()=>setShowAddModal(false)} style={{ background:'none', border:'none', color:v('text-2'), cursor:'pointer', padding:4 }}><X size={18}/></button>
        </div>

        {/* Type toggle */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginBottom:20 }}>
          {(['expense','income'] as const).map(t=>(
            <button key={t} onClick={()=>{setType(t);setCat(t==='income'?'Income':'Food');}} style={{
              padding:'10px', borderRadius:v('radius-lg'),
              border:`1px solid ${type===t?(t==='income'?v('accent'):v('red')):v('border')}`,
              background: type===t?(t==='income'?v('accent-glow'):v('red-glow')):'transparent',
              color: type===t?(t==='income'?v('accent'):v('red')):v('text-2'),
              fontFamily:v('font'), fontWeight:700, fontSize:13,
              cursor:'pointer', transition:`all var(--trans)`,
              letterSpacing:'1px',
            }}>
              {t==='income'?'+ INCOME':'− EXPENSE'}
            </button>
          ))}
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <Input label="Description" placeholder="e.g. Grocery Run" value={desc} onChange={e=>setDesc(e.target.value)} onKeyDown={e=>e.key==='Enter'&&submit()}/>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            <Input label="Amount ($)" type="number" placeholder="0.00" min="0" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)}/>
            <Input label="Date" type="date" value={date} onChange={e=>setDate(e.target.value)}/>
          </div>
          <Select label="Category" value={cat} onChange={e=>setCat(e.target.value as CategoryName)}>
            {cats.map(c=><option key={c.name} value={c.name}>{c.icon} {c.name}</option>)}
          </Select>
          <Input label="Notes (optional)" placeholder="Any extra context…" value={notes} onChange={e=>setNotes(e.target.value)}/>
        </div>

        {error && <div style={{ marginTop:12, fontSize:12, color:v('red'), fontFamily:v('font-mono') }}>⚠ {error}</div>}

        <div style={{ display:'flex', gap:10, marginTop:22 }}>
          <Btn variant="ghost" onClick={()=>setShowAddModal(false)} style={{ flex:1 }}>CANCEL</Btn>
          <Btn variant="primary" onClick={submit} style={{ flex:2, letterSpacing:'1.5px' }}>ADD →</Btn>
        </div>
      </div>
    </div>
  );
};
