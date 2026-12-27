import { useEffect, useMemo, useRef, useState } from 'react';
import { CoordLogEntry, DroneStatus, FleetDrone, RadarBlip, TelemetryFrame } from '../types/telemetry';

// Closed cubic Bezier / Catmull-Rom flight path matching the reference Mission Map
const WAYPOINTS: Array<[number, number]> = [
  [0.58, 0.76], // WP1 bottom-center-right
  [0.42, 0.66],
  [0.29, 0.44],
  [0.21, 0.25], // WP2 top-left
  [0.20, 0.56],
  [0.24, 0.78],
  [0.44, 0.72],
  [0.64, 0.52],
  [0.74, 0.26], // WP3 top-right (restricted border edge)
  [0.73, 0.62],
  [0.66, 0.76],
];

export const MISSION_PATH_POINTS: Array<[number, number]> = (() => {
  const pts: Array<[number, number]> = [];
  const n = WAYPOINTS.length;
  const stepsPerSeg = 20;
  for (let i = 0; i < n; i++) {
    const p0 = WAYPOINTS[(i - 1 + n) % n];
    const p1 = WAYPOINTS[i];
    const p2 = WAYPOINTS[(i + 1) % n];
    const p3 = WAYPOINTS[(i + 2) % n];
    for (let s = 0; s < stepsPerSeg; s++) {
      const t = s / stepsPerSeg;
      const t2 = t * t;
      const t3 = t2 * t;
      const x =
        0.5 *
        (2 * p1[0] +
          (-p0[0] + p2[0]) * t +
          (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
          (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const y =
        0.5 *
        (2 * p1[1] +
          (-p0[1] + p2[1]) * t +
          (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
          (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      pts.push([x, y]);
    }
  }
  return pts;
})();

const INITIAL_FLEET: FleetDrone[] = [
  { id: 152, callsign: 'VANGUARD-152', status: 'OPERATIONAL', battery: 91, altitude: 540, signalStrength: 96, latOffset: 0.0012, lonOffset: -0.0021, headingOffset: 0, rpmBase: 2340 },
  { id: 153, callsign: 'VANGUARD-153', status: 'ALERT', battery: 38, altitude: 312, signalStrength: 62, latOffset: -0.0031, lonOffset: 0.0018, headingOffset: 42, rpmBase: 2490 },
  { id: 154, callsign: 'VANGUARD-154', status: 'OPERATIONAL', battery: 84, altitude: 564, signalStrength: 92, latOffset: 0.0004, lonOffset: 0.0009, headingOffset: -12, rpmBase: 2295 },
  { id: 155, callsign: 'VANGUARD-155', status: 'OPERATIONAL', battery: 79, altitude: 498, signalStrength: 89, latOffset: 0.0022, lonOffset: -0.0014, headingOffset: 18, rpmBase: 2320 },
  { id: 156, callsign: 'VANGUARD-156', status: 'OFFLINE', battery: 12, altitude: 0, signalStrength: 0, latOffset: -0.0052, lonOffset: -0.0044, headingOffset: 90, rpmBase: 0 },
  { id: 157, callsign: 'VANGUARD-157', status: 'OPERATIONAL', battery: 88, altitude: 564, signalStrength: 98, latOffset: 0, lonOffset: 0, headingOffset: 0, rpmBase: 2360 },
  { id: 158, callsign: 'VANGUARD-158', status: 'OPERATIONAL', battery: 76, altitude: 445, signalStrength: 87, latOffset: 0.0019, lonOffset: 0.0027, headingOffset: -24, rpmBase: 2280 },
  { id: 159, callsign: 'VANGUARD-159', status: 'STANDBY', battery: 64, altitude: 220, signalStrength: 78, latOffset: -0.0015, lonOffset: -0.0032, headingOffset: 110, rpmBase: 1940 },
  { id: 160, callsign: 'VANGUARD-160', status: 'OPERATIONAL', battery: 93, altitude: 582, signalStrength: 95, latOffset: 0.0028, lonOffset: -0.0007, headingOffset: -8, rpmBase: 2380 },
  { id: 161, callsign: 'VANGUARD-161', status: 'ALERT', battery: 29, altitude: 280, signalStrength: 58, latOffset: -0.0026, lonOffset: 0.0035, headingOffset: 156, rpmBase: 2510 },
  { id: 162, callsign: 'VANGUARD-162', status: 'OPERATIONAL', battery: 85, altitude: 515, signalStrength: 91, latOffset: 0.0009, lonOffset: -0.0019, headingOffset: 14, rpmBase: 2310 },
  { id: 163, callsign: 'VANGUARD-163', status: 'STANDBY', battery: 59, altitude: 190, signalStrength: 74, latOffset: -0.0008, lonOffset: 0.0022, headingOffset: -70, rpmBase: 1890 },
  { id: 164, callsign: 'VANGUARD-164', status: 'OFFLINE', battery: 8, altitude: 0, signalStrength: 0, latOffset: 0.0041, lonOffset: 0.0041, headingOffset: 0, rpmBase: 0 },
  { id: 165, callsign: 'VANGUARD-165', status: 'OPERATIONAL', battery: 82, altitude: 530, signalStrength: 94, latOffset: 0.0015, lonOffset: 0.0011, headingOffset: -5, rpmBase: 2350 },
  { id: 166, callsign: 'VANGUARD-166', status: 'OPERATIONAL', battery: 77, altitude: 472, signalStrength: 88, latOffset: -0.0019, lonOffset: -0.0009, headingOffset: 31, rpmBase: 2290 },
  { id: 167, callsign: 'VANGUARD-167', status: 'ALERT', battery: 34, altitude: 305, signalStrength: 64, latOffset: 0.0033, lonOffset: -0.0028, headingOffset: -135, rpmBase: 2475 },
];

const INITIAL_BLIPS: RadarBlip[] = [
  { id: 'T-01', angle: 34, radius: 0.62, type: 'friendly', azm: 34, rng: '1.8k', alt: 540 },
  { id: 'T-02', angle: 128, radius: 0.54, type: 'hostile', azm: 128, rng: '1.4k', alt: 410 },
  { id: 'T-03', angle: 146, radius: 0.72, type: 'hostile', azm: 146, rng: '2.2k', alt: 390 },
  { id: 'T-04', angle: 238, radius: 0.48, type: 'beacon', azm: 238, rng: '0.9k', alt: 564 },
  { id: 'T-05', angle: 302, radius: 0.75, type: 'friendly', azm: 302, rng: '2.4k', alt: 515 },
];

function samplePath(progress: number): { x: number; y: number; heading: number } {
  const n = MISSION_PATH_POINTS.length;
  const f = (((progress % 1) + 1) % 1) * n;
  const idx = Math.floor(f);
  const next = (idx + 1) % n;
  const frac = f - idx;
  const [x1, y1] = MISSION_PATH_POINTS[idx];
  const [x2, y2] = MISSION_PATH_POINTS[next];
  const x = x1 + (x2 - x1) * frac;
  const y = y1 + (y2 - y1) * frac;
  const rad = Math.atan2(x2 - x1, -(y2 - y1));
  const deg = ((rad * 180) / Math.PI + 360) % 360;
  return { x, y, heading: Math.round(deg) };
}

export function useTelemetrySimulation() {
  const [isPlaying, setIsPlaying] = useState(true);
  const [autonomousMode, setAutonomousMode] = useState(true);
  const [selectedDroneId, setSelectedDroneId] = useState(157);
  const [missionProgress, setMissionProgress] = useState(0.14);
  const [timeSec, setTimeSec] = useState(14.0);
  const lastTickRef = useRef<number>(performance.now());

  useEffect(() => {
    let rafId = 0;
    const step = (now: number) => {
      const dt = Math.min(0.1, (now - lastTickRef.current) / 1000);
      lastTickRef.current = now;
      if (isPlaying) {
        setTimeSec((prev) => prev + dt);
        setMissionProgress((prev) => (prev + dt * 0.043478) % 1); // ~23s full loop
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  const frame: TelemetryFrame = useMemo(() => {
    const activeDrone = INITIAL_FLEET.find((d) => d.id === selectedDroneId) || INITIAL_FLEET[5];
    const t = timeSec;
    const pos = samplePath((missionProgress + (activeDrone.id - 157) * 0.03) % 1);

    const powerPct = Math.round(62 + Math.sin(t * 0.9) * 8 + Math.cos(t * 0.37) * 4);
    const signalStackPct = Math.round(77 + Math.sin(t * 1.15) * 6);
    const signalBars: [number, number, number, number] = [
      Math.round(72 + Math.sin(t * 1.9) * 14),
      Math.round(84 + Math.cos(t * 1.5) * 12),
      Math.round(88 + Math.sin(t * 2.2 + 1) * 10),
      Math.round(80 + Math.cos(t * 1.7 + 2) * 13),
    ];
    const particleCount = Math.round(9050 + Math.sin(t * 1.4) * 320 + Math.cos(t * 2.6) * 110);
    const altitude =
      activeDrone.status === 'OFFLINE'
        ? 0
        : Math.round(460 + Math.sin(missionProgress * Math.PI * 2) * 115 + Math.cos(t * 0.7) * 12);
    const elevation = Math.round(1380 + Math.sin(missionProgress * Math.PI * 4) * 165);
    const groundSpeed =
      activeDrone.status === 'OFFLINE'
        ? 0
        : Math.round(114 + Math.sin(t * 0.8) * 6 + (autonomousMode ? 0 : 8));
    const heading = (pos.heading + activeDrone.headingOffset + 360) % 360;
    const windHeading = Math.round((30 + Math.sin(t * 0.4) * 14 + 360) % 360);
    const pitch = Number((Math.sin(t * 1.1) * 4.2).toFixed(1));
    const roll = Number((Math.cos(t * 0.95) * 6.5).toFixed(1));

    const lat = Number((34.18288 + (0.5 - pos.y) * 0.012 + activeDrone.latOffset).toFixed(5));
    const lon = Number((-118.2145 + (pos.x - 0.5) * 0.018 + activeDrone.lonOffset).toFixed(4));

    const baseRpm = activeDrone.rpmBase || 0;
    const rotors: [number, number, number, number] =
      baseRpm === 0
        ? [0, 0, 0, 0]
        : [
            Math.round(baseRpm + Math.sin(t * 3.1) * 45),
            Math.round(baseRpm - 95 + Math.cos(t * 2.7) * 42),
            Math.round(baseRpm + 55 + Math.sin(t * 3.5 + 1.2) * 48),
            Math.round(baseRpm - 30 + Math.cos(t * 3.0 + 2.1) * 38),
          ];

    const rotorLoads: [number, number, number, number] =
      baseRpm === 0
        ? [0, 0, 0, 0]
        : [
            Math.round(78 + Math.sin(t * 2.1) * 6),
            Math.round(74 + Math.cos(t * 1.9) * 5),
            Math.round(82 + Math.sin(t * 2.5 + 1) * 7),
            Math.round(76 + Math.cos(t * 2.2) * 6),
          ];

    const thrustGauge = activeDrone.status === 'OFFLINE' ? 0 : Math.round(54 + Math.sin(t * 1.3) * 7);
    const radarAngle = (t * 68) % 360;
    const radialAngle = (t * 36) % 360;

    const calibStep = Math.floor(t * 1.8) % 16;
    const calibPath: Array<[number, number]> = [
      [1, 1], [2, 1], [3, 2], [4, 2], [5, 3], [5, 4], [4, 5], [5, 5],
      [6, 5], [7, 6], [6, 7], [5, 7], [4, 6], [3, 5], [2, 4], [2, 2],
    ];
    const [calibX, calibY] = calibPath[calibStep];

    const coordLogs: CoordLogEntry[] = Array.from({ length: 34 }, (_, idx) => {
      const offset = Math.floor(t * 2) + idx;
      const la = (34.181 + ((offset * 17) % 90) * 0.0001).toFixed(4);
      const lo = (-118.219 + ((offset * 23) % 90) * 0.0001).toFixed(4);
      const al = 480 + ((offset * 31) % 140);
      const ve = 104 + ((offset * 13) % 22);
      return { index: idx + 1, lat: la, lon: lo, alt: al, vel: ve };
    });

    const fleet: FleetDrone[] = INITIAL_FLEET.map((d) => {
      if (d.status === 'OFFLINE') return d;
      return {
        ...d,
        altitude: Math.max(120, Math.round(d.altitude + Math.sin(t * 0.7 + d.id) * 18)),
        battery: Math.max(15, Math.min(99, Math.round(d.battery + Math.sin(t * 0.2 + d.id) * 2))),
      };
    });

    return {
      timeSec: t,
      missionProgress,
      isPlaying,
      autonomousMode,
      selectedDroneId,
      powerPct,
      signalStackPct,
      signalBars,
      particleCount,
      altitude,
      elevation,
      groundSpeed,
      heading,
      windHeading,
      pitch,
      roll,
      lat,
      lon,
      droneX: pos.x,
      droneY: pos.y,
      rotors,
      rotorLoads,
      thrustGauge,
      radarAngle,
      radialAngle,
      calibX,
      calibY,
      calibMetricA: Number((0.58 + Math.sin(t * 0.9) * 0.04).toFixed(3)),
      calibMetricB: Number((0.51 + Math.cos(t * 0.8) * 0.03).toFixed(3)),
      decodeIndex: Math.floor(t * 2.5) % 16,
      activeLogRow: Math.floor(t * 3) % 34,
      batteryCells: [
        Math.round(96 + Math.sin(t * 0.6) * 2),
        Math.round(94 + Math.cos(t * 0.7) * 2),
        Math.round(97 + Math.sin(t * 0.5) * 2),
        Math.round(93 + Math.cos(t * 0.8) * 2),
      ],
      targetLocks: [
        Math.round(78 + Math.sin(t * 0.9) * 8),
        Math.round(62 + Math.cos(t * 1.1) * 9),
        Math.round(84 + Math.sin(t * 0.7) * 6),
        Math.round(52 + Math.cos(t * 1.3) * 10),
      ],
      fleet,
      coordLogs,
      radarBlips: INITIAL_BLIPS,
    };
  }, [timeSec, missionProgress, isPlaying, autonomousMode, selectedDroneId]);

  const scrubTo = (progress: number) => {
    setMissionProgress(Math.max(0, Math.min(1, progress)));
  };

  const togglePlay = () => setIsPlaying((p) => !p);
  const toggleAutonomous = () => setAutonomousMode((m) => !m);

  return {
    frame,
    scrubTo,
    togglePlay,
    toggleAutonomous,
    selectDrone: setSelectedDroneId,
    setStatusFilter: (_s: DroneStatus | 'ALL') => {},
  };
}
