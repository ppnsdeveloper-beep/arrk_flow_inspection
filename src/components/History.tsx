"use client";

import React, { useState } from 'react';
import { FlowSession, StationId } from '@/lib/types';
import { Search, Filter, Download, ChevronRight, CheckCircle2, AlertCircle, History as HistoryIcon, ArrowUpRight, Zap, Activity, Target } from 'lucide-react';
import { format } from 'date-fns';

interface HistoryProps {
  sessions: FlowSession[];
}

export const History: React.FC<HistoryProps> = ({ sessions }) => {
  const [filterStation, setFilterStation] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Reset pagination when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [filterStation, filterStatus, searchTerm, startDate, endDate]);

  const filteredSessions = sessions
    .filter(s => !!s.endTime) // Only finished sessions
    .filter(s => filterStation === 'all' || s.stationId.toString() === filterStation)
    .filter(s => filterStatus === 'all' || s.status === filterStatus)
    .filter(s => !searchTerm || s.id.toLowerCase().includes(searchTerm.toLowerCase()))
    .filter(s => {
      if (!startDate) return true;
      return s.startTime >= new Date(startDate);
    })
    .filter(s => {
      if (!endDate) return true;
      return s.startTime <= new Date(endDate);
    })
    .sort((a, b) => b.startTime.getTime() - a.startTime.getTime());

  const totalPages = Math.ceil(filteredSessions.length / pageSize);
  const pagedSessions = filteredSessions.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    
  const totalVolume = filteredSessions.reduce((acc, s) => acc + s.totalVolume, 0) / 1000;
  const totalJobs = filteredSessions.length;
  const okJobs = filteredSessions.filter(s => s.status === 'OK').length;
  const ngJobs = filteredSessions.filter(s => s.status === 'NG').length;
  const efficiency = totalJobs > 0 ? (okJobs / totalJobs) * 100 : 100;

  return (
    <div style={{ padding: '20px 40px', minHeight: '100vh' }}>
      <header style={{ marginBottom: '40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <div style={{ padding: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', border: '1px solid var(--glass-border)' }}>
            <HistoryIcon size={18} color="var(--text-secondary)" />
          </div>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '2px' }}>ARCHIVE DATA</span>
        </div>
        <h1 className="title-gradient" style={{ fontSize: '2.8rem', fontWeight: 800 }}>Operation Logs</h1>
      </header>

      <div className="glass-panel" style={{ padding: '24px', marginBottom: '32px', display: 'flex', gap: '20px', alignItems: 'center' }}>
        <div style={{ flex: 1, display: 'flex', gap: '20px' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
            <input 
              type="text" 
              placeholder="Filter by Session ID..." 
              style={{ width: '100%', paddingLeft: '48px', paddingRight: '16px', height: '48px', background: 'rgba(0,0,0,0.2)' }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase' }}>Range</div>
            <input 
              type="datetime-local" 
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              style={{ 
                background: 'rgba(0,0,0,0.2)', 
                color: 'white', 
                border: '1px solid var(--glass-border)', 
                borderRadius: '8px',
                padding: '0 12px',
                height: '48px',
                fontSize: '0.8rem'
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
                padding: '0 12px',
                height: '48px',
                fontSize: '0.8rem'
              }}
            />
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '12px' }}>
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
              minWidth: '160px'
            }}
          >
            <option value="all">All Stations</option>
            <option value="1">Station 01</option>
            <option value="2">Station 02</option>
            <option value="3">Station 03</option>
            <option value="4">Station 04</option>
          </select>

          <select 
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ 
              background: 'rgba(0,0,0,0.2)', 
              color: 'white', 
              border: '1px solid var(--glass-border)', 
              borderRadius: '8px',
              padding: '0 20px',
              height: '48px',
              minWidth: '160px'
            }}
          >
            <option value="all">All Results</option>
            <option value="OK">Status: OK</option>
            <option value="NG">Status: NG</option>
          </select>

          <button style={{ 
            background: 'var(--accent-blue)', 
            color: '#020408', 
            padding: '0 24px',
            height: '48px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontWeight: 700
          }}>
            <Download size={18} />
            Export
          </button>
        </div>
      </div>

      {/* Performance Summary Section */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', marginBottom: '32px' }}>
        <div className="glass-panel" style={{ padding: '24px', borderLeft: '4px solid var(--accent-blue)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span className="stat-label">TOTAL VOLUME</span>
            <div style={{ padding: '6px', background: 'rgba(0, 242, 255, 0.1)', borderRadius: '6px' }}>
              <Activity size={16} color="var(--accent-blue)" />
            </div>
          </div>
          <div className="metric-value" style={{ fontSize: '1.8rem' }}>
            {totalVolume.toFixed(2)} <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>L</span>
          </div>
          <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', marginTop: '8px' }}>FOR SELECTED PERIOD</div>
        </div>

        <div className="glass-panel" style={{ padding: '24px', borderLeft: '4px solid var(--accent-green)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span className="stat-label">EFFICIENCY</span>
            <div style={{ padding: '6px', background: 'rgba(0, 255, 157, 0.1)', borderRadius: '6px' }}>
              <Target size={16} color="var(--accent-green)" />
            </div>
          </div>
          <div className="metric-value" style={{ fontSize: '1.8rem', color: 'var(--accent-green)' }}>
            {efficiency.toFixed(1)}%
          </div>
          <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', marginTop: '8px' }}>{okJobs} OK / {totalJobs} TOTAL</div>
        </div>

        <div className="glass-panel" style={{ padding: '24px', borderLeft: '4px solid var(--accent-yellow)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span className="stat-label">TOTAL JOBS</span>
            <div style={{ padding: '6px', background: 'rgba(255, 230, 0, 0.1)', borderRadius: '6px' }}>
              <Zap size={16} color="var(--accent-yellow)" />
            </div>
          </div>
          <div className="metric-value" style={{ fontSize: '1.8rem' }}>
            {totalJobs}
          </div>
          <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', marginTop: '8px' }}>SESSIONS COMPLETED</div>
        </div>

        <div className="glass-panel" style={{ padding: '24px', borderLeft: '4px solid var(--accent-red)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span className="stat-label">NG COUNT</span>
            <div style={{ padding: '6px', background: 'rgba(255, 62, 62, 0.1)', borderRadius: '6px' }}>
              <AlertCircle size={16} color="var(--accent-red)" />
            </div>
          </div>
          <div className="metric-value" style={{ fontSize: '1.8rem', color: 'var(--accent-red)' }}>
            {ngJobs}
          </div>
          <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', marginTop: '8px' }}>DEFECTS DETECTED</div>
        </div>
      </div>

      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--glass-border)' }}>
              <th style={{ padding: '20px 24px', color: 'var(--text-secondary)', fontWeight: 600, fontSize: '0.7rem', letterSpacing: '1px' }}>ID</th>
              <th style={{ padding: '20px 24px', color: 'var(--text-secondary)', fontWeight: 600, fontSize: '0.7rem', letterSpacing: '1px' }}>LOCATION</th>
              <th style={{ padding: '20px 24px', color: 'var(--text-secondary)', fontWeight: 600, fontSize: '0.7rem', letterSpacing: '1px' }}>TIMESTAMP</th>
              <th style={{ padding: '20px 24px', color: 'var(--text-secondary)', fontWeight: 600, fontSize: '0.7rem', letterSpacing: '1px' }}>VOLUME METRIC</th>
              <th style={{ padding: '20px 24px', color: 'var(--text-secondary)', fontWeight: 600, fontSize: '0.7rem', letterSpacing: '1px' }}>QUALITY</th>
              <th style={{ padding: '20px 24px', color: 'var(--text-secondary)', fontWeight: 600, fontSize: '0.7rem', letterSpacing: '1px' }}></th>
            </tr>
          </thead>
          <tbody>
            {pagedSessions.map((session) => (
              <tr key={session.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)', transition: 'background 0.2s' }}>
                <td style={{ padding: '20px 24px' }} className="metric-value">{session.id.toUpperCase()}</td>
                <td style={{ padding: '20px 24px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '4px', height: '16px', background: 'var(--accent-blue)', borderRadius: '2px' }} />
                    R0{session.stationId <= 2 ? 1 : 2} / S0{session.stationId}
                  </div>
                </td>
                <td style={{ padding: '20px 24px' }}>
                  <div style={{ fontSize: '0.9rem', fontWeight: 500 }}>{format(session.startTime, 'MMM dd, HH:mm:ss')}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                    Duration: {Math.round((session.endTime!.getTime() - session.startTime.getTime()) / 1000)}s
                  </div>
                </td>
                <td style={{ padding: '20px 24px' }} className="metric-value">
                  <span style={{ fontSize: '1.1rem' }}>{session.totalVolume.toFixed(0)}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginLeft: '4px' }}>ml</span>
                </td>
                <td style={{ padding: '20px 24px' }}>
                  <div style={{ 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    gap: '8px',
                    padding: '6px 14px',
                    borderRadius: '8px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    background: session.status === 'OK' ? 'rgba(0, 255, 157, 0.08)' : 'rgba(255, 62, 62, 0.08)',
                    color: session.status === 'OK' ? 'var(--accent-green)' : 'var(--accent-red)',
                    border: session.status === 'OK' ? '1px solid rgba(0, 255, 157, 0.2)' : '1px solid rgba(255, 62, 62, 0.2)'
                  }}>
                    {session.status === 'OK' ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                    {session.status} RESULT
                  </div>
                </td>
                <td style={{ padding: '20px 24px', textAlign: 'right' }}>
                  <button style={{ 
                    background: 'rgba(255,255,255,0.05)', 
                    color: 'var(--text-secondary)',
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <ArrowUpRight size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {pagedSessions.length === 0 && (
          <div style={{ padding: '80px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <div style={{ opacity: 0.3, marginBottom: '16px' }}><HistoryIcon size={48} style={{ margin: '0 auto' }} /></div>
            <p>No operational logs found for the current filter criteria.</p>
          </div>
        )}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Showing <span style={{ color: 'white' }}>{(currentPage - 1) * pageSize + 1}</span> to <span style={{ color: 'white' }}>{Math.min(currentPage * pageSize, filteredSessions.length)}</span> of <span style={{ color: 'white' }}>{filteredSessions.length}</span> entries
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button 
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              style={{ 
                background: 'rgba(255,255,255,0.05)', 
                color: currentPage === 1 ? 'var(--text-secondary)' : 'white',
                border: '1px solid var(--glass-border)',
                padding: '8px 16px',
                borderRadius: '6px',
                cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                fontSize: '0.8rem'
              }}
            >
              Previous
            </button>
            <div style={{ display: 'flex', gap: '4px' }}>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum = i + 1;
                if (totalPages > 5 && currentPage > 3) {
                  pageNum = currentPage - 3 + i;
                }
                if (pageNum > totalPages) return null;
                
                return (
                  <button 
                    key={i}
                    onClick={() => setCurrentPage(pageNum)}
                    style={{ 
                      width: '36px',
                      height: '36px',
                      background: currentPage === pageNum ? 'var(--accent-blue)' : 'rgba(255,255,255,0.05)',
                      color: currentPage === pageNum ? '#05070a' : 'white',
                      border: '1px solid var(--glass-border)',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '0.8rem',
                      fontWeight: 700
                    }}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>
            <button 
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              style={{ 
                background: 'rgba(255,255,255,0.05)', 
                color: currentPage === totalPages ? 'var(--text-secondary)' : 'white',
                border: '1px solid var(--glass-border)',
                padding: '8px 16px',
                borderRadius: '6px',
                cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                fontSize: '0.8rem'
              }}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
