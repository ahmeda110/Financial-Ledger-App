import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useStore } from '@/store';
import { CATEGORIES } from '@/utils/constants';
import { format } from 'date-fns';
import { Btn, Input, Select, v, labelStyle } from '@/components/ui';
import type { Transaction } from '@/types';

const AddModal: React.FC = () => {
  const { showAddModal, setAddModal, addTxn } = useStore();
  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');
  const [cat, setCat] = useState<Transaction['category']>('Food');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [notes, setNotes] = useState('');
  const [err, setErr] = useState('');

  if (!showAddModal) return null;

  const cats = type === 'income'
    ? CATEGORIES.filter(c => ['Income', 'Freelance', 'Other'].includes(c.name))
    : CATEGORIES.filter(c => !['Income', 'Freelance'].includes(c.name));

  const submit = () => {
    if (!desc.trim()) { setErr('Description required'); return; }
    if (!amount || isNaN(+amount) || +amount <= 0) { setErr('Enter a valid amount'); return; }
    addTxn({
      description: desc.trim(), category: cat, date, type, notes: notes || undefined,
      amount: type === 'expense' ? -Math.abs(+amount) : Math.abs(+amount),
    });
    setAddModal(false);
    setDesc(''); setAmount(''); setNotes(''); setErr('');
  };

  return (
    <div
      onClick={e => e.target === e.currentTarget && setAddModal(false)}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(2,2,9,.85)',
        backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center',
        justifyContent: 'center', zIndex: 500, padding: 16,
        animation: 'fadeIn .15s ease',
      }}
    >
      <div style={{
        background: v('surface'), border: `1px solid ${v('border-2')}`,
        borderRadius: v('r-xl'), padding: 28, width: '100%', maxWidth: 440,
        animation: 'slideUp .2s ease',
        boxShadow: '0 24px 80px rgba(0,0,0,.8), 0 0 0 1px rgba(0,245,196,.06)',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* Top glow line */}
        <div style={{
          position: 'absolute', top: 0, left: '10%', right: '10%', height: 1,
          background: 'linear-gradient(90deg, transparent, var(--cyan), transparent)',
          opacity: .5,
        }} />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 22 }}>
          <div>
            <div style={{ fontFamily: v('font-display'), fontSize: 20, fontWeight: 700, letterSpacing: '-0.3px' }}>
              New Transaction
            </div>
            <div style={{ fontSize: 12, color: v('text-2'), marginTop: 3 }}>
              Record income or expense
            </div>
          </div>
          <button onClick={() => setAddModal(false)} style={{ background: 'none', border: 'none', color: v('text-2'), cursor: 'pointer', padding: 4 }}>
            <X size={18} />
          </button>
        </div>

        {/* Type toggle */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 20 }}>
          {(['expense', 'income'] as const).map(t => (
            <button
              key={t} onClick={() => { setType(t); setCat(t === 'income' ? 'Income' : 'Food'); }}
              style={{
                padding: '10px', borderRadius: v('r'),
                border: `1px solid ${type === t ? (t === 'income' ? 'rgba(0,245,196,.4)' : 'rgba(255,77,109,.4)') : v('border')}`,
                background: type === t ? (t === 'income' ? v('green-dim') : v('red-dim')) : v('surface-3'),
                color: type === t ? (t === 'income' ? v('green') : v('red')) : v('text-2'),
                fontFamily: v('font-display'), fontWeight: 600, fontSize: 13, cursor: 'pointer',
                transition: `all ${v('t')}`,
              }}
            >
              {t === 'income' ? '+ Income' : '− Expense'}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={labelStyle}>Description</label>
            <Input placeholder="e.g. Grocery Run" value={desc} onChange={e => setDesc(e.target.value)} onKeyDown={e => e.key === 'Enter' && submit()} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={labelStyle}>Amount ($)</label>
              <Input type="number" placeholder="0.00" min="0" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>Date</label>
              <Input type="date" value={date} onChange={e => setDate(e.target.value)} />
            </div>
          </div>
          <div>
            <label style={labelStyle}>Category</label>
            <Select value={cat} onChange={e => setCat(e.target.value as Transaction['category'])}>
              {cats.map(c => <option key={c.name} value={c.name}>{c.icon} {c.name}</option>)}
            </Select>
          </div>
          <div>
            <label style={labelStyle}>Notes <span style={{ fontWeight: 400, color: v('text-3'), textTransform: 'none', letterSpacing: 0 }}>optional</span></label>
            <Input placeholder="Add a note…" value={notes} onChange={e => setNotes(e.target.value)} />
          </div>
        </div>

        {err && <div style={{ marginTop: 10, fontSize: 12, color: v('red') }}>{err}</div>}

        <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
          <Btn variant="ghost" onClick={() => setAddModal(false)} style={{ flex: 1 }}>Cancel</Btn>
          <Btn onClick={submit} style={{ flex: 2 }}>Add Transaction</Btn>
        </div>
      </div>
    </div>
  );
};

export default AddModal;
