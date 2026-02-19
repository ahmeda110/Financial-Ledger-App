import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { format, differenceInDays, parseISO } from 'date-fns';
import { useStore } from '@/store';
import { fmt } from '@/utils/finance';
import { Card, Btn, Input, Select, ProgressBar, Badge, EmptyState, v } from '@/components/ui';
import type { Goal } from '@/types';

const ICONS = ['🛡','✈','💻','🏠','🚗','🎓','💍','🌴','💰','📈'];
const COLORS = ['#00ff87','#60a5fa','#fb923c','#f472b6','#a78bfa','#34d399','#fbbf24','#f87171'];

const GoalCard: React.FC<{ g: Goal; onDelete: (id: string) => void; onContribute: (id: string, amt: number) => void }> = ({ g, onDelete, onContribute }) => {
  const [adding, setAdding] = useState(false);
  const [amt, setAmt] = useState('');
  const pct     = Math.min(100, (g.currentAmount / g.targetAmount) * 100);
  const daysLeft = g.deadline ? differenceInDays(parseISO(g.deadline), new Date()) : null;
  const done    = pct >= 100;

  const commit = () => {
    const v2 = parseFloat(amt);
    if (!isNaN(v2) && v2 > 0) { onContribute(g.id, v2); setAmt(''); setAdding(false); }
  };

  return (
    <Card style={{ border: done ? `1px solid ${g.color}55` : undefined }}>
      {/* Top */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: `${g.color}22`, border: `1px solid ${g.color}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>{g.icon}</div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600 }}>{g.name}</div>
            <div style={{ fontSize: 10, color: v('text-3'), fontFamily: v('font-mono'), marginTop: 2, letterSpacing: '1px', textTransform: 'uppercase' }}>{g.category}</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {done && <Badge variant="success">COMPLETE</Badge>}
          {daysLeft !== null && !done && (
            <Badge variant={daysLeft < 30 ? 'danger' : daysLeft < 90 ? 'warning' : 'default'}>
              {daysLeft < 0 ? 'OVERDUE' : `${daysLeft}d left`}
            </Badge>
          )}
          <button onClick={() => onDelete(g.id)} style={{ background: 'none', border: 'none', color: v('text-3'), cursor: 'pointer', padding: 4, borderRadius: 4, transition: `all var(--trans)` }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = v('red'); (e.currentTarget as HTMLButtonElement).style.background = v('red-glow'); }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = v('text-3'); (e.currentTarget as HTMLButtonElement).style.background = 'none'; }}>
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* Progress */}
      <div style={{ marginBottom: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 7, fontSize: 13 }}>
          <span className="num" style={{ color: g.color, fontWeight: 700 }}>{fmt(g.currentAmount)}</span>
          <span className="num" style={{ color: v('text-3') }}>of {fmt(g.targetAmount)}</span>
        </div>
        <ProgressBar value={pct} color={g.color} height={7} />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 11, fontFamily: v('font-mono'), color: v('text-3') }}>
          <span>{pct.toFixed(0)}% FUNDED</span>
          <span>{fmt(g.targetAmount - g.currentAmount)} TO GO</span>
        </div>
      </div>

      {/* Contribute */}
      {!done && (adding ? (
        <div style={{ display: 'flex', gap: 7, marginTop: 10 }}>
          <input autoFocus value={amt} onChange={e => setAmt(e.target.value)} placeholder="Amount" type="number" min="1"
            onKeyDown={e => e.key === 'Enter' && commit()}
            style={{ flex: 1, background: v('surface-3'), border: `1px solid ${g.color}`, borderRadius: v('radius-sm'), padding: '6px 10px', color: v('text'), fontSize: 13, outline: 'none', fontFamily: v('font-mono') }} />
          <Btn size="sm" onClick={commit} style={{ background: g.color, color: '#000', border: 'none' }}>ADD</Btn>
          <Btn size="sm" variant="ghost" onClick={() => setAdding(false)}><X size={12} /></Btn>
        </div>
      ) : (
        <Btn variant="ghost" size="sm" fullWidth onClick={() => setAdding(true)} style={{ marginTop: 10 }}>
          + CONTRIBUTE
        </Btn>
      ))}
    </Card>
  );
};

const EMPTY_GOAL: Omit<Goal, 'id'> = {
  name: '', targetAmount: 0, currentAmount: 0, category: 'other', color: COLORS[0], icon: ICONS[0],
};

export const Goals: React.FC = () => {
  const { goals, addGoal, deleteGoal, contributeToGoal } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_GOAL);
  const [error, setError] = useState('');

  const totalSaved  = goals.reduce((s, g) => s + g.currentAmount, 0);
  const totalTarget = goals.reduce((s, g) => s + g.targetAmount, 0);
  const complete    = goals.filter(g => g.currentAmount >= g.targetAmount).length;

  const submit = () => {
    if (!form.name.trim())      { setError('Name required'); return; }
    if (form.targetAmount <= 0) { setError('Target amount must be > 0'); return; }
    addGoal(form);
    setForm(EMPTY_GOAL); setShowForm(false); setError('');
  };

  return (
    <div className="animate-fade" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
        <Card accent={v('accent')}>
          <div style={{ fontSize: 10, fontFamily: v('font-mono'), letterSpacing: '2px', color: v('text-3'), textTransform: 'uppercase', marginBottom: 10 }}>Total Saved</div>
          <div className="num" style={{ fontSize: 26, fontWeight: 700, color: v('accent') }}>{fmt(totalSaved, true)}</div>
          <div style={{ fontSize: 12, color: v('text-2'), marginTop: 4 }}>of {fmt(totalTarget, true)} target</div>
        </Card>
        <Card accent={v('yellow')}>
          <div style={{ fontSize: 10, fontFamily: v('font-mono'), letterSpacing: '2px', color: v('text-3'), textTransform: 'uppercase', marginBottom: 10 }}>Active Goals</div>
          <div className="num" style={{ fontSize: 26, fontWeight: 700 }}>{goals.length - complete}</div>
          <div style={{ fontSize: 12, color: v('text-2'), marginTop: 4 }}>{complete} completed</div>
        </Card>
        <Card>
          <div style={{ fontSize: 10, fontFamily: v('font-mono'), letterSpacing: '2px', color: v('text-3'), textTransform: 'uppercase', marginBottom: 10 }}>Overall Progress</div>
          <div className="num" style={{ fontSize: 26, fontWeight: 700, color: v('accent') }}>
            {totalTarget > 0 ? ((totalSaved / totalTarget) * 100).toFixed(0) : 0}%
          </div>
          <ProgressBar value={totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0} height={5} style={{ marginTop: 8 }} />
        </Card>
      </div>

      {/* Add Button */}
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Btn onClick={() => setShowForm(!showForm)}>
          <Plus size={14} /> {showForm ? 'CANCEL' : 'NEW GOAL'}
        </Btn>
      </div>

      {/* Add Form */}
      {showForm && (
        <Card style={{ border: `1px solid ${v('border-2')}`, animation: 'slideUp .2s ease' }}>
          <div style={{ fontFamily: v('font-display'), fontSize: 18, letterSpacing: '2px', marginBottom: 18 }}>NEW GOAL</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Input label="Goal Name" placeholder="e.g. Emergency Fund" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Input label="Target Amount ($)" type="number" min="0" value={form.targetAmount || ''} onChange={e => setForm({ ...form, targetAmount: +e.target.value })} />
              <Input label="Starting Amount ($)" type="number" min="0" value={form.currentAmount || ''} onChange={e => setForm({ ...form, currentAmount: +e.target.value })} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Select label="Category" value={form.category} onChange={e => setForm({ ...form, category: e.target.value as Goal['category'] })}>
                {(['emergency','vacation','purchase','debt','investment','other']).map(c => <option key={c}>{c}</option>)}
              </Select>
              <Input label="Deadline (optional)" type="date" value={form.deadline ?? ''} onChange={e => setForm({ ...form, deadline: e.target.value || undefined })} />
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.2px', color: v('text-2'), marginBottom: 8 }}>Icon</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {ICONS.map(ic => (
                  <button key={ic} onClick={() => setForm({ ...form, icon: ic })}
                    style={{ width: 36, height: 36, borderRadius: 9, border: `2px solid ${form.icon === ic ? v('accent') : v('border')}`, background: form.icon === ic ? v('accent-glow') : v('surface-2'), fontSize: 18, cursor: 'pointer', transition: `all var(--trans)` }}>
                    {ic}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.2px', color: v('text-2'), marginBottom: 8 }}>Color</div>
              <div style={{ display: 'flex', gap: 8 }}>
                {COLORS.map(c => (
                  <button key={c} onClick={() => setForm({ ...form, color: c })}
                    style={{ width: 26, height: 26, borderRadius: '50%', background: c, border: `3px solid ${form.color === c ? v('text') : 'transparent'}`, cursor: 'pointer', transition: `all var(--trans)`, boxShadow: form.color === c ? `0 0 10px ${c}88` : 'none' }} />
                ))}
              </div>
            </div>
          </div>
          {error && <div style={{ marginTop: 10, fontSize: 12, color: v('red'), fontFamily: v('font-mono') }}>⚠ {error}</div>}
          <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
            <Btn variant="ghost" onClick={() => setShowForm(false)} style={{ flex: 1 }}>CANCEL</Btn>
            <Btn onClick={submit} style={{ flex: 2 }}>CREATE GOAL →</Btn>
          </div>
        </Card>
      )}

      {/* Grid */}
      {goals.length === 0
        ? <EmptyState icon="◈" title="No goals yet" sub="Set your first financial goal to start tracking progress" action={<Btn onClick={() => setShowForm(true)}>Create Goal</Btn>} />
        : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(290px,1fr))', gap: 14 }} className="stagger">
            {goals.map(g => <GoalCard key={g.id} g={g} onDelete={deleteGoal} onContribute={contributeToGoal} />)}
          </div>
        )}
    </div>
  );
};
