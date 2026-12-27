export type DroneStatus = 'OPERATIONAL' | 'ALERT' | 'STANDBY' | 'OFFLINE';

export interface FleetDrone {
  id: number;
  callsign: string;
  status: DroneStatus;
  battery: number;
  altitude: number;
  signalStrength: number;
  latOffset: number;
  lonOffset: number;
  headingOffset: number;
  rpmBase: number;
}

export interface CoordLogEntry {
  index: number;
  lat: string;
  lon: string;
  alt: number;
  vel: number;
}

export interface RadarBlip {
  id: string;
  angle: number; // 0-360 deg
  radius: number; // 0.15-0.9
  type: 'friendly' | 'hostile' | 'beacon';
  azm: number;
  rng: string;
  alt: number;
}

export interface TelemetryFrame {
  timeSec: number;
  missionProgress: number; // 0..1 loop
  isPlaying: boolean;
  autonomousMode: boolean;
  selectedDroneId: number;
  powerPct: number; // 52..74
  signalStackPct: number; // 70..84
  signalBars: [number, number, number, number];
  particleCount: number; // 8500..9500
  altitude: number; // 320..580 m
  elevation: number; // 1120..1580 m
  groundSpeed: number; // 108..126 km/h
  heading: number; // 0..359
  windHeading: number;
  pitch: number;
  roll: number;
  lat: number;
  lon: number;
  droneX: number; // normalized 0..1 on map
  droneY: number; // normalized 0..1 on map
  rotors: [number, number, number, number]; // RPMs
  rotorLoads: [number, number, number, number]; // %
  thrustGauge: number; // 48..66
  radarAngle: number; // 0..360
  radialAngle: number; // 0..360
  calibX: number; // 0..9
  calibY: number; // 0..9
  calibMetricA: number;
  calibMetricB: number;
  decodeIndex: number;
  activeLogRow: number;
  batteryCells: [number, number, number, number];
  targetLocks: [number, number, number, number];
  fleet: FleetDrone[];
  coordLogs: CoordLogEntry[];
  radarBlips: RadarBlip[];
}
