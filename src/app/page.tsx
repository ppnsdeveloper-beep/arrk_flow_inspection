"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { Dashboard } from '@/components/Dashboard';
import { History } from '@/components/History';
import { Analytics } from '@/components/Analytics';
import { Settings } from '@/components/Settings';
import { simulator } from '@/lib/simulator';
import { StationStatus, FlowSession, AppSettings } from '@/lib/types';

export default function Home() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stations, setStations] = useState<StationStatus[]>([]);
  const [sessions, setSessions] = useState<FlowSession[]>([]);
  const [settings, setSettings] = useState<AppSettings>(simulator.getSettings());
  const [isClient, setIsClient] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  useEffect(() => {
    setIsClient(true);
    
    // Load saved theme
    const savedTheme = localStorage.getItem('app-theme') as 'light' | 'dark';
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.setAttribute('data-theme', savedTheme);
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
    }

    // Initial sync
    setStations([...simulator.getStations()]);
    setSessions([...simulator.getSessions()]);
    
    const interval = setInterval(() => {
      simulator.tick();
      setStations([...simulator.getStations()]);
      setSessions([...simulator.getSessions()]);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('app-theme', newTheme);
  };

  const handleUpdateSettings = (newSettings: Partial<AppSettings>) => {
    simulator.updateSettings(newSettings);
    setSettings(simulator.getSettings());
  };

  if (!isClient) return <div style={{ background: '#020408', height: '100vh' }} />;

  return (
    <main style={{ minHeight: '100vh', display: 'flex' }}>
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        theme={theme} 
        toggleTheme={toggleTheme} 
      />
      
      <div style={{ flex: 1, marginLeft: '300px', width: 'calc(100% - 300px)' }}>
        {activeTab === 'dashboard' && <Dashboard stations={stations} sessions={sessions} settings={settings} />}
        {activeTab === 'history' && <History sessions={sessions} />}
        {activeTab === 'analytics' && <Analytics stations={stations} sessions={sessions} />}
        {activeTab === 'settings' && <Settings settings={settings} onUpdate={handleUpdateSettings} />}
      </div>
    </main>
  );
}
