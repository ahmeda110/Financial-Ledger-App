import React from 'react';
import {
  LayoutDashboard, ArrowLeftRight, Target, BarChart3,
  CalendarRange, Flame, CreditCard, Bot, Sun, Moon, X,
} from 'lucide-react';
import { useStore } from '@/store';
import type { Page } from '@/types';
import { v } from '@/components/ui';

interface NavItem { id: Page; label: string; icon: React.ElementType; badge?: string; }

const NAV: NavItem[] = [
  { id:'dashboard',    label:'Overview',      icon:LayoutDashboard },
  { id:'transactions', label:'Transactions',  icon:ArrowLeftRight  },
  { id:'budget',       label:'Budget',        icon:Target          },
  { id:'analytics',   label:'Analytics',     icon:BarChart3       },
  { id:'timeline',    label:'Timeline',      icon:CalendarRange   },
  { id:'goals',       label:'Goals',         icon:Flame           },
  { id:'debt',        label:'Debt Tracker',  icon:CreditCard      },
  { id:'ai',          label:'AI Advisor',    icon:Bot, badge:'AI' },
];

export const Sidebar: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const { activePage, setActivePage, theme, toggleTheme, setSidebarOpen } = useStore();

  const nav = (id: Page) => {
    setActivePage(id);
    setSidebarOpen(false);
    onClose?.();
  };

  return (
    <div style={{
      display:'flex', flexDirection:'column', height:'100%',
      background:v('surface'), borderRight:`1px solid ${v('border')}`,
      padding:'0',
    }}>
      {/* Logo */}
      <div style={{ padding:'22px 20px 20px', borderBottom:`1px solid ${v('border')}`, position:'relative' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          {/* Logo mark */}
          <div style={{
            width:34, height:34, borderRadius:9,
            background: `linear-gradient(135deg, ${v('accent')}, ${v('accent-dim')})`,
            display:'flex', alignItems:'center', justifyContent:'center',
            boxShadow: `0 0 16px ${v('accent-glow')}`,
            flexShrink:0,
          }}>
            <span style={{ fontFamily:v('font-display'), fontSize:18, color:'#000', letterSpacing:0, lineHeight:1 }}>L</span>
          </div>
          <div>
            <div style={{ fontFamily:v('font-display'), fontSize:22, letterSpacing:'2px', lineHeight:1, color:v('text') }}>LEDGER</div>
            <div style={{ fontSize:9, fontFamily:v('font-mono'), color:v('accent'), letterSpacing:'2px', marginTop:1 }}>FINANCIAL INTELLIGENCE</div>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} style={{ position:'absolute', top:16, right:12, background:'none', border:'none', color:v('text-2'), cursor:'pointer', padding:4 }}>
            <X size={16}/>
          </button>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex:1, padding:'14px 10px', display:'flex', flexDirection:'column', gap:1, overflowY:'auto' }}>
        <div style={{ fontSize:9, fontFamily:v('font-mono'), fontWeight:600, letterSpacing:'2.5px', color:v('text-3'), textTransform:'uppercase', padding:'4px 10px 10px' }}>Navigation</div>
        {NAV.map(n => {
          const isActive = activePage === n.id;
          return (
            <button key={n.id} onClick={()=>nav(n.id)} style={{
              display:'flex', alignItems:'center', gap:10, padding:'9px 12px',
              borderRadius:v('radius'),
              border: n.badge&&!isActive ? `1px solid ${v('border')}` : '1px solid transparent',
              background: isActive ? v('accent-glow') : 'transparent',
              color: isActive ? v('accent') : v('text-2'),
              fontWeight: isActive ? 600 : 400,
              fontSize:13, cursor:'pointer',
              transition:`all var(--trans)`, width:'100%', textAlign:'left',
              fontFamily: v('font'),
            }}
              onMouseEnter={e=>{if(!isActive)(e.currentTarget as HTMLButtonElement).style.background=v('surface-2');}}
              onMouseLeave={e=>{if(!isActive)(e.currentTarget as HTMLButtonElement).style.background='transparent';}}>
              <n.icon size={15} style={{ flexShrink:0, opacity: isActive?1:.7 }}/>
              <span style={{ flex:1 }}>{n.label}</span>
              {n.badge && (
                <span style={{
                  fontSize:9, fontFamily:v('font-mono'), fontWeight:700, letterSpacing:'1px',
                  background: isActive?v('accent'):v('accent-glow'),
                  color: isActive?'#000':v('accent'),
                  padding:'1px 5px', borderRadius:3,
                  animation: isActive?'none':'glow-pulse 3s ease-in-out infinite',
                }}>{n.badge}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div style={{ padding:'12px 10px', borderTop:`1px solid ${v('border')}` }}>
        <button onClick={toggleTheme} style={{
          display:'flex', alignItems:'center', gap:10, padding:'9px 12px',
          borderRadius:v('radius'), border:'none', background:'transparent',
          color:v('text-2'), fontSize:13, cursor:'pointer',
          transition:`all var(--trans)`, width:'100%', textAlign:'left', fontFamily:v('font'),
        }}
          onMouseEnter={e=>(e.currentTarget.style.background=v('surface-2'))}
          onMouseLeave={e=>(e.currentTarget.style.background='transparent')}>
          {theme==='dark'?<Sun size={15}/>:<Moon size={15}/>}
          {theme==='dark'?'Light Mode':'Dark Mode'}
        </button>
       
      </div>
    </div>
  );
};
