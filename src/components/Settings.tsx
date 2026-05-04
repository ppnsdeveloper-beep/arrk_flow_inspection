"use client";

import React, { useState } from 'react';
import { AppSettings, StationId, StationSettings } from '@/lib/types';
import { Lock, Save, ShieldCheck, AlertTriangle, Cpu, Droplets } from 'lucide-react';

interface SettingsProps {
  settings: AppSettings;
  onUpdate: (newSettings: Partial<AppSettings>) => void;
}

export const Settings: React.FC<SettingsProps> = ({ settings, onUpdate }) => {
  const [isLocked, setIsLocked] = useState(true);
  const [password, setPassword] = useState('');
  const [localSettings, setLocalSettings] = useState(settings);
  const [error, setError] = useState('');
  const [activeStationTab, setActiveStationTab] = useState<StationId>(1);

  const handleUnlock = () => {
    if (password === '1234') {
      setIsLocked(false);
      setError('');
    } else {
      setError('Incorrect admin password');
    }
  };

  const handleSave = () => {
    onUpdate(localSettings);
    setIsLocked(true);
    setPassword('');
    alert('All station settings updated successfully');
  };

  const updateStationThreshold = (id: StationId, key: keyof StationSettings, value: number) => {
    setLocalSettings({
      ...localSettings,
      stations: {
        ...localSettings.stations,
        [id]: {
          ...localSettings.stations[id],
          [key]: value
        }
      }
    });
  };

  if (isLocked) {
    return (
      <div style={{ padding: '60px 40px', display: 'flex', justifyContent: 'center' }}>
        <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', padding: '40px', textAlign: 'center' }}>
          <div style={{ 
            width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(255, 222, 89, 0.1)', 
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' 
          }}>
            <Lock size={32} color="var(--accent-yellow)" />
          </div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>Restricted Access</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>Please enter the administrator password to modify threshold settings.</p>
          
          <input 
            type="password" 
            placeholder="Enter Password" 
            style={{ width: '100%', padding: '12px', textAlign: 'center', marginBottom: '16px', background: 'rgba(0,0,0,0.3)' }}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleUnlock()}
          />
          
          {error && <div style={{ color: 'var(--accent-red)', fontSize: '0.9rem', marginBottom: '16px' }}>{error}</div>}

          <button 
            onClick={handleUnlock}
            style={{ 
              width: '100%', padding: '12px', background: 'var(--accent-blue)', color: '#020408', 
              fontWeight: 700, fontSize: '1rem' 
            }}
          >
            Unlock System Config
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px 40px' }}>
      <header style={{ marginBottom: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <div style={{ padding: '6px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '6px', border: '1px solid var(--glass-border)' }}>
              <Cpu size={18} color="var(--text-secondary)" />
            </div>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '2px' }}>SYSTEM PARAMETERS</span>
          </div>
          <h1 className="title-gradient" style={{ fontSize: '2.8rem', fontWeight: 800 }}>Configuration</h1>
        </div>
        <button 
          onClick={handleSave}
          style={{ background: 'var(--accent-green)', color: '#020408', padding: '12px 28px', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 700, borderRadius: '12px' }}
        >
          <Save size={20} />
          Commit Changes
        </button>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '32px' }}>
        {/* Station Selector Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {[1, 2, 3, 4].map((id) => (
            <button
              key={id}
              onClick={() => setActiveStationTab(id as StationId)}
              style={{
                padding: '20px',
                textAlign: 'left',
                background: activeStationTab === id ? 'rgba(0, 242, 255, 0.1)' : 'rgba(255,255,255,0.02)',
                border: activeStationTab === id ? '1px solid var(--accent-blue)' : '1px solid var(--glass-border)',
                borderRadius: '16px',
                color: activeStationTab === id ? 'var(--accent-blue)' : 'var(--text-primary)',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ fontSize: '0.7rem', opacity: 0.6, marginBottom: '4px' }}>ROOM 0{id <= 2 ? 1 : 2}</div>
              <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>Station {id}</div>
              <div style={{ fontSize: '0.75rem', marginTop: '8px', color: 'var(--text-secondary)' }}>
                {localSettings.stations[id as StationId].minOkVolume} - {localSettings.stations[id as StationId].maxOkVolume} ml
              </div>
            </button>
          ))}
        </div>

        {/* Configuration Panel */}
        <div className="glass-panel" style={{ padding: '40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '40px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(0, 242, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Droplets color="var(--accent-blue)" size={24} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Station {activeStationTab} Thresholds</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Configure pass/fail criteria for Room 0{activeStationTab <= 2 ? 1 : 2} - S{activeStationTab}</p>
            </div>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px', marginBottom: '40px' }}>
            <div>
              <label className="stat-label" style={{ display: 'block', marginBottom: '12px' }}>Minimum Target (ml)</label>
              <input 
                type="number" 
                className="metric-value"
                style={{ width: '100%', fontSize: '1.8rem', padding: '16px', height: '70px', background: 'rgba(0,0,0,0.3)' }}
                value={localSettings.stations[activeStationTab].minOkVolume}
                onChange={(e) => updateStationThreshold(activeStationTab, 'minOkVolume', parseInt(e.target.value))}
              />
              <p style={{ marginTop: '12px', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Jobs with volume <span style={{ color: 'var(--accent-red)' }}>below</span> this value will be marked as NG.
              </p>
            </div>
            <div>
              <label className="stat-label" style={{ display: 'block', marginBottom: '12px' }}>Maximum Target (ml)</label>
              <input 
                type="number" 
                className="metric-value"
                style={{ width: '100%', fontSize: '1.8rem', padding: '16px', height: '70px', background: 'rgba(0,0,0,0.3)' }}
                value={localSettings.stations[activeStationTab].maxOkVolume}
                onChange={(e) => updateStationThreshold(activeStationTab, 'maxOkVolume', parseInt(e.target.value))}
              />
              <p style={{ marginTop: '12px', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Jobs with volume <span style={{ color: 'var(--accent-red)' }}>above</span> this value will be marked as NG.
              </p>
            </div>
          </div>

          <div style={{ padding: '24px', background: 'rgba(255, 222, 89, 0.05)', borderRadius: '16px', border: '1px solid rgba(255, 222, 89, 0.2)', display: 'flex', gap: '16px' }}>
            <AlertTriangle size={24} color="var(--accent-yellow)" />
            <div>
              <h4 style={{ color: 'var(--accent-yellow)', marginBottom: '4px', fontSize: '1rem' }}>Configuration Notice</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Each station can have unique thresholds based on the specific paint material and part being processed. 
                Ensure you have selected the correct Station ID from the sidebar before applying changes.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
