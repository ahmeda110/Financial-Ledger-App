import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Send, Trash2, Bot, User, Sparkles } from 'lucide-react';
import { format } from 'date-fns';
import { useStore } from '@/store';
import { sendAIMessage, AI_PROVIDER } from '@/utils/ai';
import { buildAIContext } from '@/utils/finance';
import { Card, Btn, Spinner, v } from '@/components/ui';

const QUICK: string[] = [
  'Where am I overspending?',
  "How's my savings rate?",
  'Pay off my Visa faster?',
  'Build me a savings plan',
  'Explain my health score',
  'What should I cut first?',
];

const renderMarkdown = (text: string): React.ReactNode[] => {
  return text.split('\n').map((line, i) => {
    // Bold: **text**
    const parts = line.split(/(\*\*[^*]+\*\*)/g).map((part, j) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={j} style={{ color: v('accent'), fontWeight: 700 }}>{part.slice(2, -2)}</strong>;
      }
      // Italic: *text*
      return part.split(/(\*[^*]+\*)/g).map((p, k) => {
        if (p.startsWith('*') && p.endsWith('*')) return <em key={k}>{p.slice(1, -1)}</em>;
        return p;
      });
    });

    if (line.startsWith('- ') || line.startsWith('• ')) {
      return <li key={i} style={{ marginLeft: 14, marginBottom: 3 }}>{parts}</li>;
    }
    if (line.startsWith('### ')) {
      return <div key={i} style={{ fontFamily: v('font-display'), fontSize: 16, letterSpacing: '1.5px', marginTop: 8, marginBottom: 4 }}>{line.slice(4)}</div>;
    }
    if (line === '') return <br key={i} />;
    return <p key={i} style={{ marginBottom: 2 }}>{parts}</p>;
  });
};

export const AIAdvisor: React.FC = () => {
  const { messages, addMessage, updateMessage, clearChat, transactions, budgets, goals, debts } = useStore();
  const [input, setInput]     = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef  = useRef<HTMLTextAreaElement>(null);

  const apiReady = !!(
    (AI_PROVIDER === 'gemini'  && import.meta.env.VITE_GEMINI_API_KEY) ||
    (AI_PROVIDER === 'claude'  && import.meta.env.VITE_ANTHROPIC_API_KEY)
  );

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const ctx = useMemo(() => buildAIContext(transactions, budgets, goals, debts), [transactions, budgets, goals, debts]);

  const send = async (text?: string) => {
    const msg = (text ?? input).trim();
    if (!msg || loading) return;
    setInput('');

    addMessage({ role: 'user', content: msg });
    const id = addMessage({ role: 'assistant', content: '', isLoading: true });
    setLoading(true);

    try {
      const reply = await sendAIMessage(msg, ctx, messages);
      updateMessage(id, { content: reply, isLoading: false });
    } catch (e) {
      updateMessage(id, {
        content: `⚠️ Error: ${e instanceof Error ? e.message : 'Unknown error'}\n\nCheck your API key setup in \`.env.local\`. See the README for instructions.`,
        isLoading: false,
      });
    }
    setLoading(false);
  };

  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)', gap: 14 }}>

      {/* Header bar */}
      <Card style={{ padding: '12px 18px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: v('accent-glow'), border: `1px solid ${v('accent')}44`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bot size={18} style={{ color: v('accent') }} />
            </div>
            <div>
              <div style={{ fontFamily: v('font-display'), fontSize: 18, letterSpacing: '2px', lineHeight: 1 }}>SAGE AI</div>
              <div style={{ fontSize: 10, fontFamily: v('font-mono'), color: v('accent'), letterSpacing: '1.5px', marginTop: 2 }}>
                {AI_PROVIDER.toUpperCase()} · {apiReady ? 'ONLINE' : 'NO KEY'}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', background: v('surface-3'), borderRadius: v('radius-sm'), fontSize: 11, color: v('text-2'), fontFamily: v('font-mono') }}>
              <Sparkles size={11} style={{ color: v('accent') }} />
              Financial context: active
            </div>
            <Btn variant="ghost" size="sm" onClick={clearChat}><Trash2 size={12} /> CLEAR</Btn>
          </div>
        </div>
      </Card>

      {/* No key warning */}
      {!apiReady && (
        <Card style={{ border: `1px solid ${v('yellow')}55`, background: 'rgba(245,158,11,0.06)', padding: '12px 18px', flexShrink: 0 }}>
          <div style={{ fontSize: 12, color: v('yellow'), fontFamily: v('font-mono'), marginBottom: 4, letterSpacing: '1px' }}>⚠ API KEY REQUIRED</div>
       
        </Card>
      )}

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16, paddingRight: 4 }}>
        {messages.filter(m => !m.isLoading || m.id === messages.at(-1)?.id).map(m => (
          <div key={m.id} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flexDirection: m.role === 'user' ? 'row-reverse' : 'row', animation: 'slideUp .2s ease' }}>
            {/* Avatar */}
            <div style={{
              width: 32, height: 32, borderRadius: 9, flexShrink: 0,
              background: m.role === 'user' ? v('surface-3') : v('accent-glow'),
              border: `1px solid ${m.role === 'user' ? v('border') : v('accent') + '44'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {m.role === 'user' ? <User size={14} style={{ color: v('text-2') }} /> : <Bot size={14} style={{ color: v('accent') }} />}
            </div>

            {/* Bubble */}
            <div style={{
              maxWidth: '76%',
              background: m.role === 'user' ? v('surface-3') : v('surface-2'),
              border: `1px solid ${m.role === 'assistant' ? v('border-2') : v('border')}`,
              borderRadius: m.role === 'user' ? '14px 4px 14px 14px' : '4px 14px 14px 14px',
              padding: '11px 15px',
              fontSize: 13, lineHeight: 1.65,
            }}>
              {m.isLoading ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: v('text-2') }}>
                  <Spinner size={14} color={v('accent')} /> <span style={{ fontFamily: v('font-mono'), fontSize: 11, letterSpacing: '1px' }}>SAGE IS THINKING…</span>
                </div>
              ) : (
                <div className="prose">{renderMarkdown(m.content)}</div>
              )}
              <div style={{ fontSize: 10, color: v('text-3'), marginTop: 6, fontFamily: v('font-mono'), textAlign: m.role === 'user' ? 'right' : 'left' }}>
                {format(new Date(m.timestamp), 'HH:mm')}
              </div>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Quick prompts */}
      {messages.length <= 1 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, flexShrink: 0 }}>
          {QUICK.map(q => (
            <button key={q} onClick={() => send(q)} style={{
              padding: '6px 13px', borderRadius: v('radius-full'),
              border: `1px solid ${v('border')}`, background: v('surface-2'),
              color: v('text-2'), fontSize: 12, cursor: 'pointer', fontFamily: v('font'),
              transition: `all var(--trans)`,
            }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = v('accent'); (e.currentTarget as HTMLButtonElement).style.color = v('accent'); }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = v('border'); (e.currentTarget as HTMLButtonElement).style.color = v('text-2'); }}>
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', flexShrink: 0 }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={onKey}
            placeholder="Ask Sage anything about your finances…"
            rows={1}
            disabled={loading || !apiReady}
            style={{
              width: '100%', background: v('surface-2'),
              border: `1px solid ${v('border')}`,
              borderRadius: v('radius-lg'), padding: '11px 16px',
              color: v('text'), fontSize: 14, fontFamily: v('font'),
              outline: 'none', resize: 'none', maxHeight: 120,
              overflow: 'auto', transition: `border-color var(--trans)`,
              opacity: !apiReady ? 0.5 : 1,
            }}
            onFocus={e => e.target.style.borderColor = v('accent')}
            onBlur={e => e.target.style.borderColor = v('border')}
          />
        </div>
        <Btn onClick={() => send()} disabled={!input.trim() || loading || !apiReady} size="lg" style={{ padding: '11px 18px', borderRadius: v('radius-lg') }}>
          {loading ? <Spinner size={15} color="#000" /> : <Send size={16} />}
        </Btn>
      </div>
    </div>
  );
};
