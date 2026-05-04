export type StationId = 1 | 2 | 3 | 4;

export interface FlowSession {
  id: string;
  stationId: StationId;
  startTime: Date;
  endTime?: Date;
  totalVolume: number;
  status: 'OK' | 'NG';
  dataPoints: { time: number; flow: number }[];
}

export interface StationStatus {
  id: StationId;
  room: number;
  isWorking: boolean;
  currentFlow: number;
  currentSessionVolume: number;
  dailyTotalVolume: number;
  dailyJobCount: number;
  dailyOkCount: number;
  dailyNgCount: number;
}

export interface StationSettings {
  minOkVolume: number;
  maxOkVolume: number;
}

export interface AppSettings {
  stations: Record<StationId, StationSettings>;
  adminPasswordHash: string;
}

export interface DashboardData {
  stations: StationStatus[];
  recentSessions: FlowSession[];
}
