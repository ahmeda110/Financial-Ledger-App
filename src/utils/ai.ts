import { GoogleGenerativeAI } from '@google/generative-ai';
import type { ChatMessage } from '@/types';

const SYSTEM = `You are Sage — a razor-sharp AI financial advisor inside Ledger, a next-gen finance app. You have real access to the user's financial data injected with each message.

STYLE: Brutally concise, insight-first, data-driven. Use **bold** for key numbers. Bullets for lists. ≤180 words unless asked for more. Reference the user's exact numbers — never generic advice.

CAPABILITIES: Spending analysis, budget optimization, debt strategies (avalanche/snowball), goal pacing, savings projections, health score breakdowns. Redirect off-topic questions gently.`;

export async function sendAIMessage(msg: string, ctx: string, history: ChatMessage[]): Promise<string> {
  const provider = import.meta.env.VITE_AI_PROVIDER ?? 'gemini';

  if (provider === 'claude') {
    const key = import.meta.env.VITE_ANTHROPIC_API_KEY;
    if (!key) throw new Error('Missing VITE_ANTHROPIC_API_KEY in .env.local');
    const msgs = history.filter(m=>!m.isLoading&&m.id!=='welcome'&&m.content).slice(-10)
      .map(m=>({role:m.role as 'user'|'assistant',content:m.content}));
    const r = await fetch('https://api.anthropic.com/v1/messages',{
      method:'POST',
      headers:{'Content-Type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
      body:JSON.stringify({model:'claude-haiku-4-5-20251001',max_tokens:1024,system:SYSTEM,messages:[...msgs,{role:'user',content:`${msg}\n\n---\n${ctx}`}]})
    });
    if(!r.ok){const e=await r.json().catch(()=>({})) as {error?:{message?:string}};throw new Error(e?.error?.message??`Claude error ${r.status}`);}
    const d=await r.json() as {content:Array<{type:string;text:string}>};
    return d.content.filter(b=>b.type==='text').map(b=>b.text).join('');
  }

  // Gemini (default — free)
  const key = import.meta.env.VITE_GEMINI_API_KEY;
  if (!key) throw new Error('No API key found. Copy .env.example to .env.local and add your free Gemini key from https://aistudio.google.com/app/apikey');
  const ai    = new GoogleGenerativeAI(key);
  const model = ai.getGenerativeModel({ model:'gemini-1.5-flash', systemInstruction:SYSTEM });
  const prior = history.filter(m=>!m.isLoading&&m.id!=='welcome'&&m.content).slice(-8)
    .map(m=>({role:m.role==='user'?('user' as const):('model' as const),parts:[{text:m.content}]}));
  const chat  = model.startChat({history:prior,generationConfig:{maxOutputTokens:700,temperature:0.7}});
  const res   = await chat.sendMessage(`${msg}\n\n---\n${ctx}`);
  return res.response.text();
}

export const AI_PROVIDER = (import.meta.env.VITE_AI_PROVIDER ?? 'gemini') as 'gemini'|'claude';
