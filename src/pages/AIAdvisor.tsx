import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Bot, Send, Trash2, Sparkles } from 'lucide-react';
import { useStore } from '@/store';
import { buildAICtx } from '@/utils/finance';
import { sendAI, AI_PROVIDER } from '@/utils/ai';
import { Btn, Spinner, v } from '@/components/ui';

const QUICK_PROMPTS = [
  'Where am I leaking money?',
  'How fast to pay off my Visa?',
  'Give me a plan to save $500 more/month',
  'Am I on track for my goals?',
  'Analyze my spending patterns',
  'Forecast my finances 6 months out',
];

// ── Markdown renderer ──
const renderMD = (text: string): React.ReactNode => {
  const lines = text.split('\n');
  const out: React.ReactNode[] = [];
  let items: string[] = [];

  const inline = (t: string) => t
    .replace(/\*\*(.+?)\*\*/g, '<strong style="color:var(--text);font-weight:700">$1</strong>')
    .replace(/\*(.+?)\*/g, '<em style="color:var(--text-2)">$1</em>')
    .replace(/`(.+?)`/g, '<code style="font-family:var(--font-mono);font-size:11px;background:var(--surface-3);padding:1px 6px;border-radius:4px;color:var(--cyan)">$1</code>');

  const flush = () => {
    if (items.length) {
      out.push(<ul key={out.length} style={{ paddingLeft: '1.2rem', margin: '.3rem 0' }}>
        {items.map((item, k) => <li key={k} style={{ marginBottom: '.15rem', fontSize: 13 }} dangerouslySetInnerHTML={{ __html: inline(item) }} />)}
      </ul>);
      items = [];
    }
  };

  lines.forEach((line, i) => {
    if (line.startsWith('- ') || line.startsWith('• ')) {
      items.push(line.slice(2));
    } else {
      flush();
      if (line.trim() === '') {
        out.push(<div key={i} style={{ height: '.35rem' }} />);
      } else {
        out.push(<p key={i} style={{ margin: '.1rem 0', fontSize: 13, lineHeight: 1.65 }} dangerouslySetInnerHTML={{ __html: inline(line) }} />);
      }
    }
  });
  flush();
  return out;
};

const AIAdvisor: React.FC = () => {
  const { messages, addMsg, updateMsg, clearChat, transactions, budgets, goals, debts } = useStore();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = useCallback(async (text: string) => {
    const msg = text.trim();
    if (!msg || loading) return;
    setInput(''); setLoading(true);
    addMsg({ role: 'user', content: msg });
    const pid = addMsg({ role: 'assistant', content: '', isLoading: true });
    try {
      const ctx = buildAICtx(transactions, budgets, goals, debts);
      const reply = await sendAI(msg, ctx, messages);
      updateMsg(pid, { content: reply, isLoading: false });
    } catch (e) {
      const m = e instanceof Error ? e.message : 'Unknown error';
      updateMsg(pid, { content: `⚠️ **Error:** ${m}`, isLoading: false });
    } finally {
      setLoading(false);
      taRef.current?.focus();
    }
  }, [loading, messages, transactions, budgets, goals, debts, addMsg, updateMsg]);

  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input); }
  };

  const hasKey = !!(import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.VITE_ANTHROPIC_API_KEY);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 130px)', minHeight: 500 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 11,
            background: 'linear-gradient(135deg, rgba(0,245,196,.15), rgba(0,245,196,.05))',
            border: `1px solid rgba(0,245,196,.3)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 20px rgba(0,245,196,.15)',
          }}>
            <Bot size={18} style={{ color: v('cyan') }} />
          </div>
          <div>
            <div style={{ fontFamily: v('font-display'), fontSize: 15, fontWeight: 700, letterSpacing: '-0.2px' }}>AI Financial Advisor</div>
            <div style={{ fontSize: 10, color: v('text-2'), marginTop: 2 }}>
              Powered by {AI_PROVIDER === 'claude' ? 'Anthropic Claude' : 'Google Gemini'} ·
              <span style={{ color: v('cyan'), marginLeft: 4 }}>Live financial data connected</span>
            </div>
          </div>
        </div>
        <Btn variant="ghost" size="sm" onClick={clearChat}><Trash2 size={12}/> Clear</Btn>
      </div>

      {/* API key notice */}
      {!hasKey && (
        <div style={{
          padding: '12px 16px', background: v('gold-dim'), border: `1px solid rgba(255,200,87,.25)`,
          borderRadius: v('r'), marginBottom: 14, fontSize: 12,
        }}>
          <strong style={{ color: v('gold'), fontFamily: v('font-display') }}>⚙️ Setup required</strong>
          <span style={{ color: v('text-2'), marginLeft: 8 }}>
            Copy <code style={{ fontFamily: v('font-mono'), fontSize: 11 }}>.env.example</code> to{' '}
            <code style={{ fontFamily: v('font-mono'), fontSize: 11 }}>.env.local</code> and add your free Gemini API key.
            Get one at <strong>aistudio.google.com/app/apikey</strong>
          </span>
        </div>
      )}

      {/* Messages */}
      <div style={{
        flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column',
        gap: 16, paddingRight: 4, marginBottom: 14,
        position: 'relative',
      }} className="scanline">
        {messages.map(m => (
          <div key={m.id} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start', animation: 'slideUp .2s ease' }}>
            {m.role === 'assistant' && (
              <div style={{
                width: 30, height: 30, borderRadius: 9, flexShrink: 0,
                background: 'rgba(0,245,196,.1)', border: '1px solid rgba(0,245,196,.25)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginRight: 10, marginTop: 2, alignSelf: 'flex-start',
              }}>
                <Sparkles size={13} style={{ color: v('cyan') }} />
              </div>
            )}
            <div style={{
              maxWidth: m.role === 'user' ? '72%' : '88%',
              padding: '11px 15px',
              borderRadius: m.role === 'user'
                ? `${v('r-lg')} ${v('r-lg')} ${v('r-sm')} ${v('r-lg')}`
                : `${v('r-lg')} ${v('r-lg')} ${v('r-lg')} ${v('r-sm')}`,
              background: m.role === 'user'
                ? 'linear-gradient(135deg, rgba(0,245,196,.2), rgba(0,245,196,.1))'
                : v('surface'),
              border: m.role === 'user' ? '1px solid rgba(0,245,196,.25)' : `1px solid ${v('border')}`,
              color: v('text'),
            }}>
              {m.isLoading ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: v('text-2') }}>
                  <Spinner size={13} color={v('cyan')} />
                  <span style={{ fontSize: 12, fontStyle: 'italic' }}>Analyzing your finances…</span>
                </div>
              ) : (
                <div className="prose">{m.role === 'assistant' ? renderMD(m.content) : m.content}</div>
              )}
              <div style={{ fontSize: 9, color: m.role === 'user' ? 'rgba(0,245,196,.5)' : v('text-3'), marginTop: 6, textAlign: m.role === 'user' ? 'right' : 'left', fontFamily: v('font-mono') }}>
                {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Quick prompts */}
      {messages.length <= 1 && (
        <div style={{ marginBottom: 12, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {QUICK_PROMPTS.map(p => (
            <button
              key={p} onClick={() => send(p)} disabled={loading}
              style={{
                padding: '6px 13px', background: v('surface'), border: `1px solid ${v('border')}`,
                borderRadius: v('r-full'), color: v('text-2'), fontSize: 11, cursor: 'pointer',
                transition: `all ${v('t')}`, fontFamily: v('font-display'),
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = v('cyan'); (e.currentTarget as HTMLButtonElement).style.color = v('cyan'); }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = v('border'); (e.currentTarget as HTMLButtonElement).style.color = v('text-2'); }}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div style={{
        display: 'flex', gap: 10, alignItems: 'flex-end',
        background: v('surface'), border: `1px solid ${v('border-2')}`,
        borderRadius: v('r-lg'), padding: '10px 14px',
        transition: `border-color ${v('t')}`,
        boxShadow: '0 0 0 0 transparent',
      }}
        onFocusCapture={e => (e.currentTarget.style.borderColor = v('border-accent'))}
        onBlurCapture={e => (e.currentTarget.style.borderColor = v('border-2'))}
      >
        <textarea
          ref={taRef} value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={onKey} disabled={loading} rows={1}
          placeholder="Ask about your finances… (Enter to send, Shift+Enter for newline)"
          style={{
            flex: 1, background: 'none', border: 'none', outline: 'none',
            color: v('text'), fontSize: 13, resize: 'none',
            fontFamily: v('font-body'), lineHeight: 1.5, maxHeight: 100, overflowY: 'auto',
          }}
        />
        <Btn size="sm" onClick={() => send(input)} disabled={!input.trim() || loading} loading={loading}>
          <Send size={12} />
        </Btn>
      </div>
    </div>
  );
};

export default AIAdvisor;
