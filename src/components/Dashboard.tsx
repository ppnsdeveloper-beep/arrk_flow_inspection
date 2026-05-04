"use client";

import React, { useState, useEffect } from 'react';
import { StationStatus, FlowSession, AppSettings } from '@/lib/types';
import { 
  Activity, 
  Droplets, 
  CheckCircle2, 
  AlertCircle, 
  Timer, 
  Cpu, 
  Zap, 
  Server,
  Layers,
  ArrowUpRight,
  Target,
  History,
  SprayCan
} from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, YAxis, XAxis, Tooltip } from 'recharts';

interface DashboardProps {
  stations: StationStatus[];
  sessions: FlowSession[];
  settings: AppSettings;
}

const StationCard: React.FC<{ station: StationStatus; sessions: FlowSession[]; settings: AppSettings }> = ({ station, sessions, settings }) => {
  const currentSession = sessions.find(s => s.stationId === station.id && !s.endTime);
  const recentData = currentSession?.dataPoints.slice(-30) || [];
  const stSettings = settings.stations[station.id];
  
  return (
    <div className="glass-panel" style={{ padding: '24px', position: 'relative', overflow: 'hidden' }}>
      {/* Scan Line Effect when working */}
      {station.isWorking && <div className="scan-line" />}
      
      {/* Background Room Number Decoration */}
      <div style={{ 
        position: 'absolute', 
        right: '-10px', 
        top: '-10px', 
        fontSize: '5rem', 
        fontWeight: 900, 
        color: 'rgba(255,255,255,0.02)',
        pointerEvents: 'none',
        userSelect: 'none'
      }}>
        {station.id}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', position: 'relative', zIndex: 2 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{ 
              background: 'rgba(255,255,255,0.05)', 
              padding: '2px 8px', 
              borderRadius: '4px', 
              fontSize: '0.65rem',
              color: 'var(--accent-blue)',
              border: '1px solid rgba(0, 242, 255, 0.2)'
            }}>
              ROOM 0{station.room}
            </span>
            <div style={{ 
              width: '6px', 
              height: '6px', 
              borderRadius: '50%', 
              background: station.isWorking ? 'var(--accent-blue)' : 'var(--text-secondary)',
              boxShadow: station.isWorking ? '0 0 10px var(--accent-blue)' : 'none'
            }} />
          </div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            Station {station.id}
            {station.isWorking && <span style={{ fontSize: '0.7rem', color: 'var(--accent-blue)', fontWeight: 400 }} className="glow-text">• ACTIVE</span>}
          </h3>
        </div>
        <div style={{ 
          background: station.isWorking ? 'rgba(0, 242, 255, 0.1)' : 'rgba(255,255,255,0.03)',
          width: '40px',
          height: '40px',
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1px solid var(--glass-border)'
        }}>
          <SprayCan color={station.isWorking ? 'var(--accent-blue)' : 'var(--text-secondary)'} size={20} />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '28px', position: 'relative', zIndex: 2 }}>
        <div>
          <div className="stat-label">Flow Rate</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
            <span className="metric-value glow-text" style={{ fontSize: '2rem', color: station.isWorking ? 'var(--accent-blue)' : 'var(--text-primary)' }}>
              {station.currentFlow.toFixed(1)}
            </span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>L/m</span>
          </div>
        </div>
        <div>
          <div className="stat-label">Current Vol</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
            <span className="metric-value" style={{ fontSize: '2rem' }}>
              {station.currentSessionVolume.toFixed(0)}
            </span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>ml</span>
          </div>
        </div>
      </div>

      {/* Progress Visualization */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', marginBottom: '6px' }}>
          <span style={{ color: 'var(--text-secondary)' }}>QC RANGE: {stSettings.minOkVolume} - {stSettings.maxOkVolume}ml</span>
          <span style={{ color: 'var(--text-secondary)' }}>{((station.currentSessionVolume / stSettings.maxOkVolume) * 100).toFixed(0)}%</span>
        </div>
        <div style={{ height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', overflow: 'hidden' }}>
          <div style={{ 
            width: `${Math.min((station.currentSessionVolume / stSettings.maxOkVolume) * 100, 100)}%`, 
            height: '100%', 
            background: station.currentSessionVolume > stSettings.maxOkVolume ? 'var(--accent-red)' : 'var(--accent-blue)',
            transition: 'width 0.5s ease',
            boxShadow: '0 0 10px var(--accent-blue)'
          }} />
        </div>
      </div>

      <div style={{ height: '100px', width: '100%', marginBottom: '16px', margin: '0 -10px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={recentData.length > 0 ? recentData : Array(20).fill({ time: 0, flow: 0 })}>
            <defs>
              <linearGradient id={`grad-${station.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--accent-blue)" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="var(--accent-blue)" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <Area 
              type="monotone" 
              dataKey="flow" 
              stroke="var(--accent-blue)" 
              fillOpacity={1} 
              fill={`url(#grad-${station.id})`} 
              strokeWidth={2}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: '1fr 1fr', 
        gap: '12px',
        paddingBottom: '20px',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        marginBottom: '20px',
        position: 'relative',
        zIndex: 2
      }}>
        <div className="glass-panel" style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
          <div style={{ fontSize: '0.6rem', color: 'var(--text-secondary)' }}>DAILY TOTAL</div>
          <div className="metric-value" style={{ fontSize: '0.9rem' }}>{(station.dailyTotalVolume / 1000).toFixed(2)} L</div>
        </div>
        <div className="glass-panel" style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
          <div style={{ fontSize: '0.6rem', color: 'var(--text-secondary)' }}>EFFICIENCY</div>
          <div className="metric-value status-ok" style={{ fontSize: '0.9rem' }}>
            {station.dailyJobCount > 0 ? ((station.dailyOkCount / station.dailyJobCount) * 100).toFixed(0) : '100'}%
          </div>
        </div>
      </div>

      {/* Recent Jobs List (Last 5) */}
      <div style={{ marginBottom: '20px' }}>
        <div className="stat-label" style={{ marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <History size={12} /> Recent Sessions
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {sessions
            .filter(s => s.stationId === station.id && !!s.endTime)
            .sort((a, b) => b.startTime.getTime() - a.startTime.getTime())
            .slice(0, 5)
            .map((s, i) => {
              const avgFlow = s.dataPoints.length > 0 
                ? s.dataPoints.reduce((acc, p) => acc + p.flow, 0) / s.dataPoints.length 
                : 0;
              
              return (
                <div key={s.id} style={{ 
                  display: 'grid', 
                  gridTemplateColumns: '0.8fr 1fr 1fr 0.5fr', 
                  fontSize: '0.7rem', 
                  padding: '10px 8px',
                  background: i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'transparent',
                  borderRadius: '6px',
                  alignItems: 'center',
                  borderBottom: '1px solid rgba(255,255,255,0.02)'
                }}>
                  <div style={{ lineHeight: 1.2 }}>
                    <div style={{ color: 'var(--accent-blue)', fontWeight: 600 }}>{s.startTime.toLocaleTimeString('en-GB', { hour12: false })}</div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.6rem' }}>{s.endTime?.toLocaleTimeString('en-GB', { hour12: false })}</div>
                  </div>
                  <div className="metric-value" style={{ fontSize: '0.85rem' }}>
                    {s.totalVolume.toFixed(0)}<span style={{color: 'var(--text-secondary)', fontSize: '0.6rem', marginLeft: '2px'}}>ml</span>
                  </div>
                  <div className="metric-value" style={{ color: 'var(--accent-yellow)', fontSize: '0.85rem' }}>
                    {avgFlow.toFixed(1)}<span style={{color: 'var(--text-secondary)', fontSize: '0.6rem', marginLeft: '2px'}}>L/m</span>
                  </div>
                  <div style={{ 
                    textAlign: 'right', 
                    fontWeight: 800, 
                    fontSize: '0.75rem',
                    color: s.status === 'OK' ? 'var(--accent-green)' : 'var(--accent-red)',
                    textShadow: s.status === 'OK' ? '0 0 10px rgba(0, 255, 157, 0.3)' : '0 0 10px rgba(255, 62, 62, 0.3)'
                  }}>
                    {s.status}
                  </div>
                </div>
              );
            })}
          {sessions.filter(s => s.stationId === station.id && !!s.endTime).length === 0 && (
            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textAlign: 'center', padding: '10px' }}>
              Waiting for initial data...
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export const Dashboard: React.FC<DashboardProps> = ({ stations, sessions, settings }) => {
  const totalVolumeToday = stations.reduce((acc, s) => acc + s.dailyTotalVolume, 0) / 1000;
  const room1Total = stations.filter(s => s.room === 1).reduce((acc, s) => acc + s.dailyTotalVolume, 0) / 1000;
  const room2Total = stations.filter(s => s.room === 2).reduce((acc, s) => acc + s.dailyTotalVolume, 0) / 1000;
  
  const totalJobs = stations.reduce((acc, s) => acc + s.dailyJobCount, 0);
  const okJobs = stations.reduce((acc, s) => acc + s.dailyOkCount, 0);

  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div style={{ padding: '20px 40px', minHeight: '100vh' }}>
      {/* Top System Bar */}
      <div className="glass-panel" style={{ 
        padding: '12px 24px', 
        marginBottom: '32px', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        background: 'rgba(10, 14, 20, 0.4)',
        borderLeft: '4px solid var(--accent-blue)'
      }}>
        <div style={{ display: 'flex', gap: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Server size={16} color="var(--accent-blue)" />
            <span style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '1px' }}>CORE: <span className="status-ok">OPERATIONAL</span></span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Activity size={16} color="var(--accent-blue)" />
            <span style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '1px' }}>SENSORS: <span style={{ color: 'white' }}>04/04</span></span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Zap size={16} color="var(--accent-yellow)" />
            <span style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '1px' }}>UPTIME: <span style={{ color: 'white' }}>12d 4h 22m</span></span>
          </div>
        </div>
        <div className="metric-value" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          {currentTime.toLocaleTimeString()} | {currentTime.toLocaleDateString()}
        </div>
      </div>

      <header style={{ marginBottom: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '32px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <div style={{ padding: '6px', background: 'var(--accent-blue)', borderRadius: '6px' }}>
                <Layers size={18} color="#05070a" />
              </div>
              <span style={{ color: 'var(--accent-blue)', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '2px' }}>CONTROL CENTER</span>
            </div>
            <h1 className="title-gradient" style={{ fontSize: '2.8rem', fontWeight: 800, lineHeight: 1 }}>Live Monitoring</h1>
          </div>
          
          <div style={{ display: 'flex', gap: '16px' }}>
            <div className="glass-panel" style={{ padding: '16px 24px', textAlign: 'right', minWidth: '180px', borderBottom: '3px solid var(--accent-blue)' }}>
              <div className="stat-label">System Total</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 700 }} className="metric-value">{totalVolumeToday.toFixed(2)} <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>L</span></div>
            </div>
            <div className="glass-panel" style={{ padding: '16px 24px', textAlign: 'right', minWidth: '180px', borderBottom: '3px solid var(--accent-green)' }}>
              <div className="stat-label">Yield Rate</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--accent-green)' }} className="metric-value">
                {totalJobs > 0 ? ((okJobs / totalJobs) * 100).toFixed(1) : '100'}%
              </div>
            </div>
          </div>
        </div>

        {/* Room & Station Breakdown Row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          {/* Room 01 Summary */}
          <div className="glass-panel" style={{ padding: '20px', background: 'rgba(0, 242, 255, 0.02)', border: '1px solid rgba(0, 242, 255, 0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-blue)' }}>ROOM 01 SUMMARY</h4>
              <div className="metric-value" style={{ fontSize: '1.2rem' }}>{room1Total.toFixed(2)} L</div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              {stations.filter(s => s.room === 1).map(s => (
                <div key={s.id} style={{ padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Station {s.id}</span>
                  <span className="metric-value">{(s.dailyTotalVolume / 1000).toFixed(2)} L</span>
                </div>
              ))}
            </div>
          </div>

          {/* Room 02 Summary */}
          <div className="glass-panel" style={{ padding: '20px', background: 'rgba(0, 255, 157, 0.02)', border: '1px solid rgba(0, 255, 157, 0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-green)' }}>ROOM 02 SUMMARY</h4>
              <div className="metric-value" style={{ fontSize: '1.2rem' }}>{room2Total.toFixed(2)} L</div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              {stations.filter(s => s.room === 2).map(s => (
                <div key={s.id} style={{ padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Station {s.id}</span>
                  <span className="metric-value">{(s.dailyTotalVolume / 1000).toFixed(2)} L</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </header>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', 
        gap: '24px' 
      }}>
        {stations.map(station => (
          <StationCard key={station.id} station={station} sessions={sessions} settings={settings} />
        ))}
      </div>

      {/* Background Decorative Element */}
      <div style={{ 
        position: 'fixed', 
        bottom: '40px', 
        right: '40px', 
        opacity: 0.05, 
        zIndex: -1,
        pointerEvents: 'none'
      }}>
        <Target size={300} strokeWidth={1} />
      </div>
    </div>
  );
};
