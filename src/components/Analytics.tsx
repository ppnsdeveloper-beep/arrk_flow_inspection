"use client";

import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from 'recharts';
import { StationStatus, FlowSession } from '@/lib/types';
import { Search, History as HistoryIcon, Activity, Target, Zap, AlertCircle, Download } from 'lucide-react';
import { format, startOfDay, endOfDay, isWithinInterval, subDays } from 'date-fns';

const COLORS = ['var(--accent-green)', 'var(--accent-red)'];

interface AnalyticsProps {
  stations: StationStatus[];
  sessions: FlowSession[];
}

export const Analytics: React.FC<AnalyticsProps> = ({ stations, sessions }) => {
  const [filterStation, setFilterStation] = useState<string>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  const filteredSessions = sessions
    .filter(s => !!s.endTime)
    .filter(s => filterStation === 'all' || s.stationId.toString() === filterStation)
    .filter(s => {
      if (!startDate) return true;
      return s.startTime >= new Date(startDate);
    })
    .filter(s => {
      if (!endDate) return true;
      return s.startTime <= new Date(endDate);
    });

  const totalVolume = filteredSessions.reduce((acc, s) => acc + s.totalVolume, 0) / 1000;
  const totalJobs = filteredSessions.length;
  const okJobs = filteredSessions.filter(s => s.status === 'OK').length;
  const ngJobs = filteredSessions.filter(s => s.status === 'NG').length;
  const efficiency = totalJobs > 0 ? (okJobs / totalJobs) * 100 : 100;
  
  // Chart Data: Group by Station
  const stationData = stations.map(station => {
    const sSessions = filteredSessions.filter(s => s.stationId === station.id);
    return {
      name: `Station 0${station.id}`,
      ok: sSessions.filter(s => s.status === 'OK').length,
      ng: sSessions.filter(s => s.status === 'NG').length,
    };
  });

  const pieData = [
    { name: 'OK', value: okJobs },
    { name: 'NG', value: ngJobs },
  ];
  return (
    <div style={{ padding: '20px 40px' }}>
      <header style={{ marginBottom: '40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <div style={{ padding: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', border: '1px solid var(--glass-border)' }}>
            <Activity size={18} color="var(--accent-blue)" />
          </div>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '2px' }}>DATA INSIGHTS</span>
        </div>
        <h1 className="title-gradient" style={{ fontSize: '2.8rem', fontWeight: 800 }}>Performance Analytics</h1>
      </header>

      {/* Filter Bar (Same as History) */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '32px', display: 'flex', gap: '20px', alignItems: 'center' }}>
        <div style={{ flex: 1, display: 'flex', gap: '24px', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Time Period</div>
            <input 
              type="datetime-local" 
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              style={{ 
                background: 'rgba(0,0,0,0.2)', 
                color: 'white', 
                border: '1px solid var(--glass-border)', 
                borderRadius: '8px',
                padding: '0 16px',
                height: '48px',
                fontSize: '0.85rem'
              }}
            />
            <span style={{ color: 'var(--text-secondary)' }}>—</span>
            <input 
              type="datetime-local" 
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              style={{ 
                background: 'rgba(0,0,0,0.2)', 
                color: 'white', 
                border: '1px solid var(--glass-border)', 
                borderRadius: '8px',
                padding: '0 16px',
                height: '48px',
                fontSize: '0.85rem'
              }}
            />
          </div>

          <div style={{ width: '1px', height: '30px', background: 'rgba(255,255,255,0.1)' }} />

          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Station</div>
            <select 
              value={filterStation}
              onChange={(e) => setFilterStation(e.target.value)}
              style={{ 
                background: 'rgba(0,0,0,0.2)', 
                color: 'white', 
                border: '1px solid var(--glass-border)', 
                borderRadius: '8px',
                padding: '0 20px',
                height: '48px',
                minWidth: '180px'
              }}
            >
              <option value="all">Global (All Stations)</option>
              {stations.map(s => <option key={s.id} value={s.id.toString()}>Station 0{s.id}</option>)}
            </select>
          </div>
        </div>

        <button style={{ 
          background: 'var(--accent-blue)', 
          color: '#020408', 
          padding: '0 24px',
          height: '48px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontWeight: 700,
          borderRadius: '8px'
        }}>
          <Download size={18} />
          Report
        </button>
      </div>

      {/* Performance Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', marginBottom: '32px' }}>
        <div className="glass-panel" style={{ padding: '24px', borderLeft: '4px solid var(--accent-blue)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span className="stat-label">TOTAL VOLUME</span>
            <Activity size={16} color="var(--accent-blue)" />
          </div>
          <div className="metric-value" style={{ fontSize: '1.8rem' }}>{totalVolume.toFixed(2)} <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>L</span></div>
        </div>
        <div className="glass-panel" style={{ padding: '24px', borderLeft: '4px solid var(--accent-green)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span className="stat-label">EFFICIENCY</span>
            <Target size={16} color="var(--accent-green)" />
          </div>
          <div className="metric-value" style={{ fontSize: '1.8rem', color: 'var(--accent-green)' }}>{efficiency.toFixed(1)}%</div>
        </div>
        <div className="glass-panel" style={{ padding: '24px', borderLeft: '4px solid var(--accent-yellow)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span className="stat-label">TOTAL JOBS</span>
            <Zap size={16} color="var(--accent-yellow)" />
          </div>
          <div className="metric-value" style={{ fontSize: '1.8rem' }}>{totalJobs}</div>
        </div>
        <div className="glass-panel" style={{ padding: '24px', borderLeft: '4px solid var(--accent-red)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span className="stat-label">NG COUNT</span>
            <AlertCircle size={16} color="var(--accent-red)" />
          </div>
          <div className="metric-value" style={{ fontSize: '1.8rem', color: 'var(--accent-red)' }}>{ngJobs}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '24px', fontSize: '1.1rem', fontWeight: 600 }}>Station Distribution (Filtered)</h3>
          <div style={{ height: '350px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stationData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-secondary)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ background: '#0d1117', border: '1px solid var(--glass-border)', borderRadius: '8px' }}
                  itemStyle={{ fontSize: '0.9rem' }}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                <Bar dataKey="ok" name="OK Work" fill="var(--accent-green)" radius={[4, 4, 0, 0]} barSize={40} />
                <Bar dataKey="ng" name="NG Work" fill="var(--accent-red)" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '24px', fontSize: '1.1rem', fontWeight: 600 }}>Overall Quality Ratio</h3>
          <div style={{ height: '350px', position: 'relative' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={110}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ background: '#0d1117', border: '1px solid var(--glass-border)', borderRadius: '8px' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ 
              position: 'absolute', 
              top: '50%', 
              left: '50%', 
              transform: 'translate(-50%, -50%)',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--accent-green)' }}>{efficiency.toFixed(1)}%</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Overall Yield</div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};
