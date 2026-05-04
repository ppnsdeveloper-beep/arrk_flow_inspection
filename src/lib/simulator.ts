import { StationStatus, StationId, FlowSession, AppSettings, StationSettings } from './types';

export class FlowSimulator {
  private stations: StationStatus[];
  private sessions: FlowSession[] = [];
  private settings: AppSettings = {
    stations: {
      1: { minOkVolume: 450, maxOkVolume: 550 },
      2: { minOkVolume: 450, maxOkVolume: 550 },
      3: { minOkVolume: 450, maxOkVolume: 550 },
      4: { minOkVolume: 450, maxOkVolume: 550 },
    },
    adminPasswordHash: '1234'
  };

  constructor() {
    this.stations = [1, 2, 3, 4].map(id => ({
      id: id as StationId,
      room: id <= 2 ? 1 : 2,
      isWorking: false,
      currentFlow: 0,
      currentSessionVolume: 0,
      dailyTotalVolume: 0,
      dailyJobCount: 0,
      dailyOkCount: 0,
      dailyNgCount: 0,
    }));
  }

  public getStations() {
    return this.stations;
  }

  public getSessions() {
    return this.sessions;
  }

  public getSettings() {
    return this.settings;
  }

  public updateSettings(newSettings: Partial<AppSettings>) {
    this.settings = { ...this.settings, ...newSettings };
  }

  public tick() {
    this.stations.forEach(s => {
      if (Math.random() < 0.02) {
        if (!s.isWorking) {
          this.startSession(s.id);
        } else {
          this.endSession(s.id);
        }
      }

      if (s.isWorking) {
        const noise = (Math.random() - 0.5) * 1;
        s.currentFlow = 10 + noise;
        
        const flowPerSecond = s.currentFlow / 60;
        s.currentSessionVolume += flowPerSecond * 1000;
        s.dailyTotalVolume += flowPerSecond * 1000;

        const currentSession = this.sessions.find(sess => sess.stationId === s.id && !sess.endTime);
        if (currentSession) {
          currentSession.totalVolume = s.currentSessionVolume;
          currentSession.dataPoints.push({
            time: (Date.now() - currentSession.startTime.getTime()) / 1000,
            flow: s.currentFlow
          });
        }
      } else {
        s.currentFlow = 0;
      }
    });
  }

  private startSession(stationId: StationId) {
    const s = this.stations.find(st => st.id === stationId);
    if (s) {
      s.isWorking = true;
      s.currentSessionVolume = 0;
      const newSession: FlowSession = {
        id: Math.random().toString(36).substr(2, 9),
        stationId,
        startTime: new Date(),
        totalVolume: 0,
        status: 'OK',
        dataPoints: []
      };
      this.sessions.push(newSession);
    }
  }

  private endSession(stationId: StationId) {
    const s = this.stations.find(st => st.id === stationId);
    if (s) {
      s.isWorking = false;
      const session = this.sessions.find(sess => sess.stationId === stationId && !sess.endTime);
      if (session) {
        session.endTime = new Date();
        
        // Use per-station settings
        const stSettings = this.settings.stations[stationId];
        session.status = (session.totalVolume >= stSettings.minOkVolume && session.totalVolume <= stSettings.maxOkVolume) ? 'OK' : 'NG';
        
        s.dailyJobCount++;
        if (session.status === 'OK') s.dailyOkCount++;
        else s.dailyNgCount++;
      }
      s.currentSessionVolume = 0;
    }
  }
}

export const simulator = new FlowSimulator();
