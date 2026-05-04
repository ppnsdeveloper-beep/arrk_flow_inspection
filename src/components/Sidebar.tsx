"use client";

import React from 'react';
import { 
  LayoutDashboard, 
  History, 
  BarChart3, 
  Settings, 
  Paintbrush2,
  ChevronRight,
  ShieldCheck,
  Terminal,
  SprayCan,
  Sun,
  Moon
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, theme, toggleTheme }) => {
  const menuItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Control Center' },
    { id: 'history', icon: History, label: 'Operational Logs' },
    { id: 'analytics', icon: BarChart3, label: 'Performance' },
    { id: 'settings', icon: Settings, label: 'System Config' },
  ];

  return (
    <div className="glass-panel sidebar" style={{
      width: '280px',
      height: 'calc(100vh - 40px)',
      margin: '20px',
      padding: '32px 24px',
      display: 'flex',
      flexDirection: 'column',
      position: 'fixed',
      left: 0,
      top: 0,
      zIndex: 100
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '48px', padding: '0 8px' }}>
        <div style={{ 
          background: 'linear-gradient(135deg, var(--accent-blue), #00a2ff)', 
          padding: '10px', 
          borderRadius: '14px',
          boxShadow: '0 0 20px rgba(0, 242, 255, 0.4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <SprayCan size={24} color="#020408" strokeWidth={2.5} />
        </div>
        <div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800, letterSpacing: '-0.5px', lineHeight: 1 }}>
            FLOW<span style={{ color: 'var(--accent-blue)' }}>INSPECTION</span>
          </h2>
          <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', letterSpacing: '2px', marginTop: '4px' }}>VERSION DEMO</div>
        </div>
      </div>

      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', fontWeight: 700, letterSpacing: '1px', marginBottom: '8px', paddingLeft: '12px' }}>MANAGEMENT</div>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 16px',
                width: '100%',
                background: isActive ? 'rgba(0, 242, 255, 0.08)' : 'transparent',
                color: isActive ? 'var(--accent-blue)' : 'var(--text-secondary)',
                border: isActive ? '1px solid rgba(0, 242, 255, 0.2)' : '1px solid transparent',
                borderRadius: '12px',
                fontSize: '0.9rem',
                fontWeight: isActive ? 600 : 500,
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                {item.label}
              </div>
              {isActive && <ChevronRight size={14} />}
            </button>
          );
        })}
      </nav>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Theme Toggle Button */}
        <button 
          onClick={toggleTheme}
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '12px', 
            padding: '12px 16px', 
            background: 'rgba(128,128,128,0.1)', 
            borderRadius: '12px',
            color: 'var(--text-primary)',
            fontSize: '0.85rem',
            fontWeight: 600
          }}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          Switch to {theme === 'dark' ? 'Light' : 'Dark'}
        </button>

        <div style={{ 
          padding: '20px', 
          background: 'rgba(128,128,128,0.05)', 
          borderRadius: '16px',
          border: '1px solid var(--glass-border)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <ShieldCheck size={16} color="var(--accent-green)" />
            <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>Secure Link</span>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            Encryption active. Sensor data logging active.
          </div>
        </div>

        <div style={{ 
          padding: '12px 16px', 
          background: 'rgba(0,0,0,0.1)', 
          borderRadius: '10px',
          fontSize: '0.7rem',
          color: 'var(--text-secondary)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontFamily: 'JetBrains Mono, monospace'
        }}>
          <Terminal size={14} />
          <span>SRV_NODE_01: ONLINE</span>
        </div>
      </div>
    </div>
  );
};
