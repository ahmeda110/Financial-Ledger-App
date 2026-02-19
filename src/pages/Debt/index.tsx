import React, { useState } from 'react';
import { Plus, Trash2, X, TrendingDown } from 'lucide-react';
import { useStore } from '@/store';
import { fmt, calcDebtPayoff } from '@/utils/finance';
import { Card, Btn, Input, Select, ProgressBar, Badge, EmptyState, v } from '@/components/ui';
import type { Debt } from '@/types';

const TYPE_LABELS: Record<Debt['type'], string> = {
  credit_card: 'Credit Card', student_loan: 'Student Loan',
  car_loan: 'Car Loan', mortgage: 'Mortgage',
  personal: 'Personal Loan', other: 'Other',
};
const TYPE_ICONS: Record<Debt['type'], string> = {
  credit_card: '◇', student_loan: '◉', car_loan: '◎', mortgage: '⌂', personal: '◈', other: '○',
};

const DebtCard: React.FC<{ d: Debt; onDelete: (id:string)=>void; onPay: (id:string,amt:number)=>void }> = ({ d, onDelete, onPay }) => {
  const [paying, setPaying] = useState(false);
  const [amt, setAmt]       = useState(d.minimumPayment.toString());
  const { months, totalInterest } = calcDebtPayoff(d);
  const paid = d.originalBalance - d.balance;
  const pct  = Math.min(100, (paid / d.originalBalance) * 100);
  const yrs  = Math.floor(months / 12);
  const mo   = months % 12;

  const commit = () => {
    const v2 = parseFloat(amt);
    if (!isNaN(v2) && v2 > 0) { onPay(d.id, v2); setAmt(d.minimumPayment.toString()); setPaying(false); }
  };

  const badgeType = d.interestRate > 15 ? 'danger' : d.interestRate > 8 ? 'warning' : 'default';

  return (
    <Card style={{ border: `1px solid ${d.interestRate > 15 ? v('red') + '44' : v('border')}` }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 9, background: v('surface-3'), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontFamily: v('font-mono') }}>
            {TYPE_ICONS[d.type]}
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600 }}>{d.name}</div>
            <div style={{ fontSize: 10, color: v('text-3'), fontFamily: v('font-mono'), letterSpacing: '1px', marginTop: 2 }}>{TYPE_LABELS[d.type].toUpperCase()}</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Badge variant={badgeType}>{d.interestRate}% APR</Badge>
          <button onClick={() => onDelete(d.id)} style={{ background: 'none', border: 'none', color: v('text-3'), cursor: 'pointer', padding: 4, borderRadius: 4, transition: `all var(--trans)` }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = v('red'); (e.currentTarget as HTMLButtonElement).style.background = v('red-glow'); }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = v('text-3'); (e.currentTarget as HTMLButtonElement).style.background = 'none'; }}>
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* Balance */}
      <div className="num" style={{ fontSize: 28, fontWeight: 700, color: v('red'), marginBottom: 10 }}>{fmt(d.balance)}</div>

      {/* Progress */}
      <ProgressBar value={pct} color={v('accent')} height={6} />
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, marginBottom: 14, fontSize: 11, fontFamily: v('font-mono'), color: v('text-3') }}>
        <span>{fmt(paid, true)} PAID</span>
        <span>{pct.toFixed(0)}% PAID OFF</span>
      </div>

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, marginBottom: 14 }}>
        {[
          { label: 'Min Payment', val: fmt(d.minimumPayment) },
          { label: 'Payoff Time', val: yrs > 0 ? `${yrs}y ${mo}m` : `${mo}mo` },
          { label: 'Total Interest', val: fmt(totalInterest, true) },
        ].map(s => (
          <div key={s.label} style={{ padding: '8px 10px', background: v('surface-2'), borderRadius: v('radius-sm'), textAlign: 'center' }}>
            <div style={{ fontSize: 9, fontFamily: v('font-mono'), letterSpacing: '1px', color: v('text-3'), textTransform: 'uppercase', marginBottom: 5 }}>{s.label}</div>
            <div className="num" style={{ fontSize: 13, fontWeight: 600 }}>{s.val}</div>
          </div>
        ))}
      </div>

      {/* Make payment */}
      {paying ? (
        <div style={{ display: 'flex', gap: 7 }}>
          <input autoFocus value={amt} onChange={e => setAmt(e.target.value)} type="number" min="1"
            onKeyDown={e => e.key === 'Enter' && commit()}
            style={{ flex: 1, background: v('surface-3'), border: `1px solid ${v('accent')}`, borderRadius: v('radius-sm'), padding: '7px 10px', color: v('text'), fontSize: 13, outline: 'none', fontFamily: v('font-mono') }} />
          <Btn size="sm" onClick={commit}>PAY</Btn>
          <Btn size="sm" variant="ghost" onClick={() => setPaying(false)}><X size={12} /></Btn>
        </div>
      ) : (
        <Btn variant="accent-ghost" size="sm" fullWidth onClick={() => setPaying(true)}>
          <TrendingDown size={13} /> MAKE PAYMENT
        </Btn>
      )}
    </Card>
  );
};

const EMPTY: Omit<Debt, 'id'> = {
  name: '', balance: 0, originalBalance: 0, interestRate: 0, minimumPayment: 0, dueDay: 1, type: 'credit_card',
};

export const Debt: React.FC = () => {
  const { debts, addDebt, deleteDebt, makePayment } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm]         = useState(EMPTY);
  const [error, setError]       = useState('');

  const totalDebt    = debts.reduce((s, d) => s + d.balance, 0);
  const totalMinPay  = debts.reduce((s, d) => s + d.minimumPayment, 0);
  const highRate     = debts.reduce((a, d) => d.interestRate > a.interestRate ? d : a, debts[0]);

  const submit = () => {
    if (!form.name.trim())       { setError('Name required'); return; }
    if (form.balance <= 0)       { setError('Balance must be > 0'); return; }
    if (form.interestRate < 0)   { setError('Invalid interest rate'); return; }
    addDebt({ ...form, originalBalance: form.originalBalance || form.balance });
    setForm(EMPTY); setShowForm(false); setError('');
  };

  return (
    <div className="animate-fade" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
        <Card accent={v('red')}>
          <div style={{ fontSize: 10, fontFamily: v('font-mono'), letterSpacing: '2px', color: v('text-3'), textTransform: 'uppercase', marginBottom: 10 }}>Total Debt</div>
          <div className="num" style={{ fontSize: 26, fontWeight: 700, color: v('red') }}>{fmt(totalDebt, true)}</div>
          <div style={{ fontSize: 12, color: v('text-2'), marginTop: 4 }}>{debts.length} account{debts.length !== 1 ? 's' : ''}</div>
        </Card>
        <Card>
          <div style={{ fontSize: 10, fontFamily: v('font-mono'), letterSpacing: '2px', color: v('text-3'), textTransform: 'uppercase', marginBottom: 10 }}>Monthly Minimums</div>
          <div className="num" style={{ fontSize: 26, fontWeight: 700 }}>{fmt(totalMinPay)}</div>
          <div style={{ fontSize: 12, color: v('text-2'), marginTop: 4 }}>required per month</div>
        </Card>
        <Card>
          <div style={{ fontSize: 10, fontFamily: v('font-mono'), letterSpacing: '2px', color: v('text-3'), textTransform: 'uppercase', marginBottom: 10 }}>Highest Rate</div>
          <div className="num" style={{ fontSize: 26, fontWeight: 700, color: highRate ? v('red') : v('text-2') }}>
            {highRate ? `${highRate.interestRate}%` : '—'}
          </div>
          <div style={{ fontSize: 12, color: v('text-2'), marginTop: 4 }}>{highRate?.name ?? 'No debts'}</div>
        </Card>
      </div>

      {/* Strategy tip */}
      {debts.length > 1 && (
        <Card style={{ background: v('accent-glow-2'), border: `1px solid ${v('accent')}33`, padding: '14px 18px' }}>
          <div style={{ fontSize: 11, fontFamily: v('font-mono'), letterSpacing: '1.5px', color: v('accent'), marginBottom: 5 }}>AVALANCHE STRATEGY TIP</div>
          <div style={{ fontSize: 13, color: v('text-2') }}>
            Pay minimums on all debts, then throw every extra dollar at <strong style={{ color: v('text') }}>{highRate?.name}</strong> ({highRate?.interestRate}% APR). This saves the most interest over time.
          </div>
        </Card>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Btn onClick={() => setShowForm(!showForm)}><Plus size={14} /> {showForm ? 'CANCEL' : 'ADD DEBT'}</Btn>
      </div>

      {/* Form */}
      {showForm && (
        <Card style={{ border: `1px solid ${v('border-2')}`, animation: 'slideUp .2s ease' }}>
          <div style={{ fontFamily: v('font-display'), fontSize: 18, letterSpacing: '2px', marginBottom: 18 }}>ADD DEBT ACCOUNT</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Input label="Account Name" placeholder="e.g. Chase Visa" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              <Select label="Type" value={form.type} onChange={e => setForm({ ...form, type: e.target.value as Debt['type'] })}>
                {Object.entries(TYPE_LABELS).map(([k, v2]) => <option key={k} value={k}>{v2}</option>)}
              </Select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
              <Input label="Current Balance ($)" type="number" min="0" value={form.balance || ''} onChange={e => setForm({ ...form, balance: +e.target.value })} />
              <Input label="Interest Rate (%)" type="number" min="0" step="0.01" value={form.interestRate || ''} onChange={e => setForm({ ...form, interestRate: +e.target.value })} />
              <Input label="Min Payment ($)" type="number" min="0" value={form.minimumPayment || ''} onChange={e => setForm({ ...form, minimumPayment: +e.target.value })} />
            </div>
          </div>
          {error && <div style={{ marginTop: 10, fontSize: 12, color: v('red'), fontFamily: v('font-mono') }}>⚠ {error}</div>}
          <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
            <Btn variant="ghost" onClick={() => setShowForm(false)} style={{ flex: 1 }}>CANCEL</Btn>
            <Btn onClick={submit} style={{ flex: 2 }}>ADD ACCOUNT →</Btn>
          </div>
        </Card>
      )}

      {debts.length === 0
        ? <EmptyState icon="◈" title="No debts tracked" sub="Add your credit cards, loans, and other debts to track payoff progress" action={<Btn onClick={() => setShowForm(true)}>Add Debt</Btn>} />
        : <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 14 }} className="stagger">
            {debts.map(d => <DebtCard key={d.id} d={d} onDelete={deleteDebt} onPay={makePayment} />)}
          </div>
      }
    </div>
  );
};
