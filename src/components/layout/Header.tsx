import React from 'react';
import { Menu, Plus } from 'lucide-react';
import { format } from 'date-fns';
import { useStore } from '@/store';
import { Btn, v } from '@/components/ui';
import type { Page } from '@/types';

const TITLES: Record<Page, string> = {
  dashboard:'OVERVIEW', transactions:'TRANSACTIONS', budget:'BUDGET',
  analytics:'ANALYTICS', timeline:'TIMELINE', goals:'GOALS', debt:'DEBT TRACKER', ai:'AI ADVISOR',
};

export const Header: React.FC<{ onMenuClick?: () => void }> = ({ onMenuClick }) => {
  const { activePage, setShowAddModal } = useStore();
  return (
    <header style={{
      display:'flex', alignItems:'center', justifyContent:'space-between',
      padding:'14px 28px',
      background:v('surface'),
      borderBottom:`1px solid ${v('border')}`,
      position:'sticky', top:0, zIndex:50,
      backdropFilter:'blur(12px)',
    }}>
      <div style={{ display:'flex', alignItems:'center', gap:14 }}>
        {onMenuClick && (
          <button onClick={onMenuClick} style={{ background:'none', border:'none', color:v('text-2'), cursor:'pointer', padding:4, display:'flex' }}>
            <Menu size={20}/>
          </button>
        )}
        <div>
          <h1 style={{
            fontFamily:v('font-display'), fontSize:20, letterSpacing:'3px',
            color:v('text'), lineHeight:1,
          }}>{TITLES[activePage]}</h1>
          <div style={{ fontSize:10, fontFamily:v('font-mono'), color:v('text-3'), marginTop:2, letterSpacing:'1.5px' }}>
            {format(new Date(), 'EEEE · MMM d, yyyy').toUpperCase()}
          </div>
        </div>
      </div>

      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
        <div style={{
          padding:'5px 12px', background:v('accent-glow'),
          border:`1px solid ${v('accent')}33`, borderRadius:v('radius-full'),
          fontSize:10, fontFamily:v('font-mono'), color:v('accent'), letterSpacing:'1.5px',
        }}>LIVE</div>
        <Btn onClick={()=>setShowAddModal(true)} size="sm" style={{ letterSpacing:'1px' }}>
          <Plus size={13}/> ADD
        </Btn>
      </div>
    </header>
  );
};
