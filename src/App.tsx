import React, { useEffect, useState } from 'react';
import { useStore } from '@/store';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { AddTransactionModal } from '@/components/modals/AddTransactionModal';
import { Dashboard } from '@/pages/Dashboard';
import { Transactions } from '@/pages/Transactions';
import { Budget } from '@/pages/Budget';
import { Analytics } from '@/pages/Analytics';
import { Timeline } from '@/pages/Timeline';
import { Goals } from '@/pages/Goals';
import { Debt } from '@/pages/Debt';
import { AIAdvisor } from '@/pages/AI';

const PAGES = {
  dashboard:    <Dashboard />,
  transactions: <Transactions />,
  budget:       <Budget />,
  analytics:    <Analytics />,
  timeline:     <Timeline />,
  goals:        <Goals />,
  debt:         <Debt />,
  ai:           <AIAdvisor />,
};

export default function App() {
  const { activePage, theme, sidebarOpen, setSidebarOpen } = useStore();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // Sync theme to DOM
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // Responsive listener
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>

      {/* ── Desktop Sidebar ── */}
      {!isMobile && (
        <div style={{ width: 'var(--sidebar-w)', flexShrink: 0, height: '100vh', position: 'sticky', top: 0 }}>
          <Sidebar />
        </div>
      )}

      {/* ── Mobile Drawer ── */}
      {isMobile && sidebarOpen && (
        <>
          <div onClick={() => setSidebarOpen(false)} style={{
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
            zIndex: 99, animation: 'fadeIn .15s ease',
          }} />
          <div style={{
            position: 'fixed', left: 0, top: 0, bottom: 0, width: 260,
            zIndex: 100, animation: 'slideLeft .2s cubic-bezier(0.22,1,0.36,1)',
          }}>
            <Sidebar onClose={() => setSidebarOpen(false)} />
          </div>
        </>
      )}

      {/* ── Main ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>

        <Header onMenuClick={isMobile ? () => setSidebarOpen(!sidebarOpen) : undefined} />

        <main style={{
          flex: 1,
          overflowY: 'auto',
          padding: '24px 28px',
          // Subtle grid background
          backgroundImage: [
            'linear-gradient(rgba(0,255,135,0.015) 1px, transparent 1px)',
            'linear-gradient(90deg, rgba(0,255,135,0.015) 1px, transparent 1px)',
          ].join(','),
          backgroundSize: '40px 40px',
        }}>
          {PAGES[activePage]}
        </main>
      </div>

      {/* ── Modal ── */}
      <AddTransactionModal />
    </div>
  );
}
