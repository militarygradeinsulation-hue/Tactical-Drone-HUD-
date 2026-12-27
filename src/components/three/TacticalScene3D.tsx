import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';

type CameraPresetId = 'establishing' | 'sensor' | 'rotors' | 'top';
type FinishPresetId = 'obsidian' | 'crimson' | 'titanium';

const CAMERA_PRESETS: Record<CameraPresetId, { label: string; pos: [number, number, number]; target: [number, number, number] }> = {
  establishing: { label: '3/4 ORBIT', pos: [4.6, 2.7, 5.1], target: [0, 0.55, 0] },
  sensor: { label: 'OPTICS POD', pos: [1.9, 0.65, 2.4], target: [0, 0.32, 0.85] },
  rotors: { label: 'ROTOR RIG', pos: [-3.4, 2.2, 2.8], target: [0, 0.85, 0] },
  top: { label: 'PLAN VIEW', pos: [0.01, 6.2, 0.01], target: [0, 0.4, 0] },
};

const FINISH_PRESETS: Record<FinishPresetId, { label: string; hull: number; trim: number; glow: number }> = {
  obsidian: { label: 'OBSIDIAN CYAN', hull: 0x18212b, trim: 0x3b4d5e, glow: 0x76d4eb },
  crimson: { label: 'ARGUS CRIMSON', hull: 0x241311, trim: 0x5c2b22, glow: 0xe8512b },
  titanium: { label: 'TITANIUM LAB', hull: 0x62707d, trim: 0x9aa9b8, glow: 0x00e5ff },
};

function makePadTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#090e14';
  ctx.fillRect(0, 0, 512, 512);

  // Brushed technical micro-grid
  ctx.strokeStyle = 'rgba(118, 212, 235, 0.14)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 512; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Concentric range rings
  [110, 175, 235].forEach((r, idx) => {
    ctx.strokeStyle = idx === 1 ? 'rgba(232, 85, 39, 0.45)' : 'rgba(118, 212, 235, 0.35)';
    ctx.lineWidth = idx === 1 ? 2 : 1.5;
    ctx.beginPath();
    ctx.arc(256, 256, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const TacticalScene3D: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [preset, setPreset] = useState<CameraPresetId>('establishing');
  const [finish, setFinish] = useState<FinishPresetId>('obsidian');
  const [exploded, setExploded] = useState(0);
  const [dockOpen, setDockOpen] = useState(true);
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [showFx, setShowFx] = useState(true);
  const [webglError, setWebglError] = useState<string | null>(null);

  const stateRef = useRef({
    preset: 'establishing' as CameraPresetId,
    exploded: 0,
    autoOrbit: true,
    showFx: true,
    finish: 'obsidian' as FinishPresetId,
    transitioning: false,
  });

  useEffect(() => {
    stateRef.current.preset = preset;
    stateRef.current.transitioning = true;
  }, [preset]);

  useEffect(() => {
    stateRef.current.exploded = exploded;
  }, [exploded]);

  useEffect(() => {
    stateRef.current.autoOrbit = autoOrbit;
  }, [autoOrbit]);

  useEffect(() => {
    stateRef.current.showFx = showFx;
  }, [showFx]);

  useEffect(() => {
    stateRef.current.finish = finish;
  }, [finish]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch (e) {
      setWebglError(e instanceof Error ? e.message : 'WebGL initialization failed.');
      return;
    }

    const gl = renderer.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
    const isSoftwareGl = /SwiftShader|llvmpipe|Software/i.test(rendererStr);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2));
    renderer.setSize(container.clientWidth || 960, container.clientHeight || 600);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070b10);
    scene.fog = new THREE.FogExp2(0x070b10, 0.036);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = roomTex;

    const camera = new THREE.PerspectiveCamera(42, (container.clientWidth || 960) / (container.clientHeight || 600), 0.1, 100);
    camera.position.set(...CAMERA_PRESETS.establishing.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.minDistance = 2.1;
    controls.maxDistance = 12;
    controls.target.set(...CAMERA_PRESETS.establishing.target);
    controls.addEventListener('start', () => {
      stateRef.current.transitioning = false;
    });

    // Warm key directional + cool sky/ground fill
    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.6);
    keyLight.position.set(5.5, 8.5, 4.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 22;
      keyLight.shadow.camera.left = -4;
      keyLight.shadow.camera.right = 4;
      keyLight.shadow.camera.top = 4;
      keyLight.shadow.camera.bottom = -4;
    }
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0x76d4eb, 0x161214, 0.85);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0xe85527, 1.1);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    // Ground plane + landing pad
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(42, 42),
      new THREE.MeshStandardMaterial({ color: 0x070b10, roughness: 0.92, metalness: 0.08 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = !isSoftwareGl;
    scene.add(ground);

    const padTex = makePadTexture();
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 3.35, 0.1, 48),
      new THREE.MeshStandardMaterial({ map: padTex, roughness: 0.55, metalness: 0.35 })
    );
    pad.position.y = 0.05;
    pad.receiveShadow = !isSoftwareGl;
    scene.add(pad);

    // Materials updated smoothly by finish selector
    const hullMat = new THREE.MeshStandardMaterial({ color: FINISH_PRESETS.obsidian.hull, roughness: 0.38, metalness: 0.72 });
    const trimMat = new THREE.MeshStandardMaterial({ color: FINISH_PRESETS.obsidian.trim, roughness: 0.45, metalness: 0.82 });
    const glowMat = new THREE.MeshStandardMaterial({
      color: FINISH_PRESETS.obsidian.glow,
      emissive: FINISH_PRESETS.obsidian.glow,
      emissiveIntensity: 1.6,
      roughness: 0.2,
    });
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: 0x0c1824,
      roughness: 0.08,
      metalness: 0.1,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
    });

    // Composite Recon UAV Assembly Group (12+ parts)
    const uavRoot = new THREE.Group();
    uavRoot.position.y = 0.75;
    scene.add(uavRoot);

    const parts: Array<{ mesh: THREE.Object3D; basePos: THREE.Vector3; explodeOffset: THREE.Vector3 }> = [];
    const registerPart = (obj: THREE.Object3D, ex: number, ey: number, ez: number) => {
      obj.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) {
          c.castShadow = !isSoftwareGl;
          c.receiveShadow = !isSoftwareGl;
        }
      });
      uavRoot.add(obj);
      parts.push({
        mesh: obj,
        basePos: obj.position.clone(),
        explodeOffset: new THREE.Vector3(ex, ey, ez),
      });
    };

    // 1. Beveled Extruded Fuselage Core
    const hullShape = new THREE.Shape();
    hullShape.moveTo(-0.45, -1.1);
    hullShape.lineTo(0.45, -1.1);
    hullShape.lineTo(0.62, 0.25);
    hullShape.lineTo(0.24, 1.35);
    hullShape.lineTo(-0.24, 1.35);
    hullShape.lineTo(-0.62, 0.25);
    hullShape.closePath();

    const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
      depth: 0.28,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.06,
      bevelSegments: 3,
    });
    hullGeo.rotateX(Math.PI / 2);
    const fuselage = new THREE.Mesh(hullGeo, hullMat);
    fuselage.position.set(0, 0.18, 0);
    registerPart(fuselage, 0, 0.2, 0);

    // 2. Top Spine Radome / Avionics Cowling
    const canopyGeo = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.01, 0.28),
        new THREE.Vector2(0.22, 0.24),
        new THREE.Vector2(0.36, 0.08),
        new THREE.Vector2(0.38, 0.0),
      ],
      28
    );
    const canopy = new THREE.Mesh(canopyGeo, trimMat);
    canopy.scale.set(0.95, 1, 1.75);
    canopy.position.set(0, 0.24, -0.05);
    registerPart(canopy, 0, 0.9, 0);

    // 3. Swept Left & Right Airfoil Wings
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, -0.35);
    wingShape.lineTo(1.55, -0.78);
    wingShape.lineTo(1.65, -0.45);
    wingShape.lineTo(0.1, 0.35);
    wingShape.closePath();
    const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
      depth: 0.055,
      bevelEnabled: true,
      bevelSize: 0.02,
      bevelThickness: 0.02,
    });
    wingGeo.rotateX(Math.PI / 2);

    const wingR = new THREE.Mesh(wingGeo, trimMat);
    wingR.position.set(0.32, 0.04, 0.15);
    registerPart(wingR, 0.9, 0.1, 0);

    const wingL = new THREE.Mesh(wingGeo, trimMat);
    wingL.scale.x = -1;
    wingL.position.set(-0.32, 0.04, 0.15);
    registerPart(wingL, -0.9, 0.1, 0);

    // 4. Nose Gimbal Pod + Optical Glass Lens
    const gimbalGroup = new THREE.Group();
    gimbalGroup.position.set(0, -0.14, 0.95);
    const gimbalHousing = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 20), trimMat);
    const opticalLens = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.12, 24), lensMat);
    opticalLens.rotation.x = Math.PI / 2;
    opticalLens.position.z = 0.18;
    const sensorRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.015, 12, 28), glowMat);
    sensorRing.position.z = 0.24;
    gimbalGroup.add(gimbalHousing, opticalLens, sensorRing);
    registerPart(gimbalGroup, 0, -0.45, 0.95);

    // 5. Quad Carbon Rotor Arms + Shrouds + Spinning Blades
    const rotors: THREE.Object3D[] = [];
    const armConfigs = [
      { x: 1.05, z: 0.72 },
      { x: -1.05, z: 0.72 },
      { x: 1.12, z: -0.78 },
      { x: -1.12, z: -0.78 },
    ];
    armConfigs.forEach((cfg, idx) => {
      const armGroup = new THREE.Group();
      armGroup.position.set(cfg.x, 0.16, cfg.z);

      const shroud = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.032, 12, 32), trimMat);
      shroud.rotation.x = Math.PI / 2;

      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.14, 16), hullMat);

      const bladeGroup = new THREE.Group();
      const bladeGeo = new THREE.BoxGeometry(0.74, 0.014, 0.075);
      const blade1 = new THREE.Mesh(bladeGeo, hullMat);
      const blade2 = new THREE.Mesh(bladeGeo, hullMat);
      blade2.rotation.y = Math.PI / 2;
      bladeGroup.add(blade1, blade2);
      bladeGroup.position.y = 0.06;
      rotors.push(bladeGroup);

      const navBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), glowMat);
      navBeacon.position.set(cfg.x > 0 ? 0.42 : -0.42, 0, 0);

      // Strut bar back to core
      const strutLen = Math.hypot(cfg.x, cfg.z) * 0.65;
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.055, strutLen), hullMat);
      strut.position.set(-cfg.x * 0.28, -0.04, -cfg.z * 0.28);
      strut.lookAt(0, -0.04, 0);

      armGroup.add(shroud, hub, bladeGroup, navBeacon, strut);
      registerPart(armGroup, cfg.x * 0.55, 0.4 + (idx % 2) * 0.18, cfg.z * 0.45);
    });

    // 6. Tail Empennage + Glowing Exhaust Slit
    const tailGroup = new THREE.Group();
    tailGroup.position.set(0, 0.18, -1.12);
    const finL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.42, 0.46), trimMat);
    finL.position.set(-0.28, 0.16, 0);
    finL.rotation.z = 0.28;
    const finR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.42, 0.46), trimMat);
    finR.position.set(0.28, 0.16, 0);
    finR.rotation.z = -0.28;
    const exhaustBar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.04), glowMat);
    exhaustBar.position.set(0, -0.06, -0.05);
    tailGroup.add(finL, finR, exhaustBar);
    registerPart(tailGroup, 0, 0.35, -0.9);

    // 7. Ground Skid Landing Gear
    const gearGroup = new THREE.Group();
    gearGroup.position.set(0, -0.35, 0);
    [-0.48, 0.48].forEach((gx) => {
      const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.85, 12), trimMat);
      skid.rotation.x = Math.PI / 2;
      skid.position.set(gx, -0.28, 0);
      const legF = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.38, 10), hullMat);
      legF.position.set(gx * 0.85, -0.1, 0.45);
      legF.rotation.z = gx > 0 ? -0.32 : 0.32;
      const legB = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.38, 10), hullMat);
      legB.position.set(gx * 0.85, -0.1, -0.45);
      legB.rotation.z = gx > 0 ? -0.32 : 0.32;
      gearGroup.add(skid, legF, legB);
    });
    registerPart(gearGroup, 0, -0.65, 0);

    // 8. Three-Effect Layer: Bezier FlowBeams + Crackling Plasma Arcs + Orbital Sparks
    const fxGroup = new THREE.Group();
    scene.add(fxGroup);

    const beamCurves = [
      new THREE.QuadraticBezierCurve3(new THREE.Vector3(-2.6, 0.1, -2.1), new THREE.Vector3(-1.1, 1.8, -0.8), new THREE.Vector3(0, 0.9, 0)),
      new THREE.QuadraticBezierCurve3(new THREE.Vector3(2.6, 0.1, -2.1), new THREE.Vector3(1.1, 1.8, -0.8), new THREE.Vector3(0, 0.9, 0)),
      new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.1, 2.7), new THREE.Vector3(0.4, 1.4, 1.7), new THREE.Vector3(0, 0.7, 0.9)),
    ];
    const beamPulses: Array<{ curve: THREE.QuadraticBezierCurve3; mesh: THREE.Mesh; offset: number }> = [];
    beamCurves.forEach((curve, idx) => {
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 36, 0.012, 8, false),
        new THREE.MeshBasicMaterial({ color: 0x76d4eb, transparent: true, opacity: 0.36 })
      );
      fxGroup.add(tube);
      for (let p = 0; p < 2; p++) {
        const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), glowMat);
        fxGroup.add(pulse);
        beamPulses.push({ curve, mesh: pulse, offset: idx * 0.28 + p * 0.5 });
      }
    });

    // Crackling Arc line updated procedurally
    const arcPoints = Array.from({ length: 18 }, () => new THREE.Vector3());
    const arcGeo = new THREE.BufferGeometry().setFromPoints(arcPoints);
    const arcLine = new THREE.Line(
      arcGeo,
      new THREE.LineBasicMaterial({ color: 0x9be8fa, transparent: true, opacity: 0.85 })
    );
    fxGroup.add(arcLine);

    // Spark Particle Field
    const sparkCount = 90;
    const sparkPos = new Float32Array(sparkCount * 3);
    for (let i = 0; i < sparkCount; i++) {
      const a = (i / sparkCount) * Math.PI * 2;
      const r = 1.6 + (i % 5) * 0.32;
      sparkPos[i * 3] = Math.cos(a) * r;
      sparkPos[i * 3 + 1] = 0.25 + ((i * 7) % 13) * 0.14;
      sparkPos[i * 3 + 2] = Math.sin(a) * r;
    }
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
    const sparks = new THREE.Points(
      sparkGeo,
      new THREE.PointsMaterial({ color: 0x76d4eb, size: 0.045, transparent: true, opacity: 0.72 })
    );
    fxGroup.add(sparks);

    let raf = 0;
    let last = performance.now();
    let elapsed = 0;
    let currentExplode = 0;
    let isDrawing = false;
    let dirty = true;

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 600;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      dirty = true;
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    const animate = (now: number) => {
      raf = requestAnimationFrame(animate);
      if (isSoftwareGl && isDrawing) return;

      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt;

      // Apply finish palette live
      const pal = FINISH_PRESETS[stateRef.current.finish];
      hullMat.color.setHex(pal.hull);
      trimMat.color.setHex(pal.trim);
      glowMat.color.setHex(pal.glow);
      glowMat.emissive.setHex(pal.glow);

      // Rotor spin & gentle hover breathing
      rotors.forEach((r, idx) => {
        r.rotation.y += dt * (idx % 2 === 0 ? 18 : -18);
      });
      uavRoot.position.y = 0.78 + Math.sin(elapsed * 1.9) * 0.045;
      gimbalGroup.rotation.y = Math.sin(elapsed * 0.9) * 0.35;

      // Smooth exploded assembly interpolation
      currentExplode = THREE.MathUtils.damp(currentExplode, stateRef.current.exploded / 100, 6.5, dt);
      parts.forEach((p) => {
        p.mesh.position.copy(p.basePos).addScaledVector(p.explodeOffset, currentExplode);
      });

      // Animate Three-Effect Bezier FlowBeams, Crackling Plasma Arc, and Sparks
      fxGroup.visible = stateRef.current.showFx;
      if (fxGroup.visible) {
        beamPulses.forEach((bp) => {
          const u = (elapsed * 0.48 + bp.offset) % 1;
          bp.curve.getPointAt(u, bp.mesh.position);
        });
        const posAttr = arcGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < 18; i++) {
          const tArc = i / 17;
          const x = THREE.MathUtils.lerp(-1.05, 1.05, tArc);
          const jitter = i === 0 || i === 17 ? 0 : Math.sin(elapsed * 42 + i * 3.7) * 0.085;
          const y = 0.92 + Math.sin(tArc * Math.PI) * 0.25 + jitter;
          const z = 0.72 + Math.cos(elapsed * 37 + i * 2.9) * (i === 0 || i === 17 ? 0 : 0.06);
          posAttr.setXYZ(i, x, y, z);
        }
        posAttr.needsUpdate = true;
        sparks.rotation.y += dt * 0.28;
      }

      // Smooth preset camera transition
      if (stateRef.current.transitioning) {
        const targetPreset = CAMERA_PRESETS[stateRef.current.preset];
        camera.position.x = THREE.MathUtils.damp(camera.position.x, targetPreset.pos[0], 5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, targetPreset.pos[1], 5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, targetPreset.pos[2], 5, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, targetPreset.target[0], 5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, targetPreset.target[1], 5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, targetPreset.target[2], 5, dt);
      }

      controls.autoRotate = stateRef.current.autoOrbit && !stateRef.current.transitioning;
      controls.autoRotateSpeed = 0.65;
      controls.update();

      if (dirty || !isSoftwareGl || elapsed > 0) {
        isDrawing = true;
        renderer.render(scene, camera);
        isDrawing = false;
        dirty = false;
      }
    };

    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      roomTex.dispose();
      pmrem.dispose();
      padTex.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative w-full h-full bg-[#070b10] overflow-hidden select-none">
      {/* Isolated WebGL Viewport Canvas */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#090c10] text-[#e85527] font-mono-hud text-xs p-6">
          WEBGL CONTEXT ERROR: {webglError}
        </div>
      )}

      {/* Minimal Top-Left Corner Telemetry Tag (No blur over WebGL) */}
      <div className="pointer-events-none absolute top-3 left-3 px-2.5 py-1.5 bg-[#090d13]/95 border border-[#1d2e3d] font-mono-hud text-[10px]">
        <div className="text-[#76d4eb] font-semibold tracking-wider">RECON UAV // COMPOSITE RIG 11-B</div>
        <div className="text-[#6f8596] text-[9px] mt-0.5">DRAG ORBIT · SCROLL ZOOM · PRESETS BELOW</div>
      </div>

      {/* Collapsible Bottom Control Dock (<= 12% viewport height, opaque dark surface) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[min(920px,94%)] bg-[#090e14] border border-[#223444] font-mono-hud text-[10px]">
        <div className="px-3 py-1 flex items-center justify-between border-b border-[#182634]">
          <span className="text-[#76d4eb] tracking-widest text-[9.5px] uppercase">
            3D INSPECTION CONTROLS
          </span>
          <button
            type="button"
            onClick={() => setDockOpen((o) => !o)}
            className="flex items-center gap-1 text-[#9fc8d9] hover:text-[#76d4eb] cursor-pointer text-[9px]"
          >
            <span>{dockOpen ? 'COLLAPSE' : 'CONTROLS'}</span>
            {dockOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
          </button>
        </div>

        {dockOpen && (
          <div className="px-3 py-2 flex flex-wrap items-center justify-between gap-3">
            {/* Camera Presets */}
            <div className="flex items-center gap-1">
              <span className="text-[#5a7284] mr-1">VIEW:</span>
              {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPreset(id)}
                  className={`px-2 py-0.5 border text-[9px] cursor-pointer transition-colors ${
                    preset === id
                      ? 'bg-[#76d4eb] border-[#76d4eb] text-[#071017] font-bold'
                      : 'border-[#1d2e3d] text-[#9fc8d9] hover:border-[#76d4eb]'
                  }`}
                >
                  {CAMERA_PRESETS[id].label}
                </button>
              ))}
            </div>

            {/* Exploded View Slider */}
            <div className="flex items-center gap-2">
              <span className="text-[#5a7284]">EXPLODE:</span>
              <input
                type="range"
                min={0}
                max={100}
                value={exploded}
                onChange={(e) => setExploded(Number(e.target.value))}
                className="w-24 accent-[#76d4eb] cursor-pointer"
              />
              <span className="w-8 text-right text-[#e6f1f7] tabular-nums">{exploded}%</span>
            </div>

            {/* Material Finish + Auto-Orbit */}
            <div className="flex items-center gap-1.5">
              {(Object.keys(FINISH_PRESETS) as FinishPresetId[]).map((fk) => (
                <button
                  key={fk}
                  type="button"
                  onClick={() => setFinish(fk)}
                  className={`px-2 py-0.5 border text-[9px] cursor-pointer ${
                    finish === fk
                      ? 'bg-[#e85527] border-[#e85527] text-[#090c10] font-bold'
                      : 'border-[#1d2e3d] text-[#9fc8d9] hover:border-[#e85527]'
                  }`}
                >
                  {FINISH_PRESETS[fk].label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setAutoOrbit((a) => !a)}
                className={`px-2 py-0.5 border text-[9px] flex items-center gap-1 cursor-pointer ${
                  autoOrbit ? 'border-[#76d4eb] text-[#76d4eb]' : 'border-[#1d2e3d] text-[#5a7284]'
                }`}
              >
                <RotateCcw className="w-2.5 h-2.5" />
                <span>ORBIT</span>
              </button>
              <button
                type="button"
                onClick={() => setShowFx((f) => !f)}
                className={`px-2 py-0.5 border text-[9px] cursor-pointer ${
                  showFx ? 'border-[#76d4eb] text-[#76d4eb]' : 'border-[#1d2e3d] text-[#5a7284]'
                }`}
              >
                THREE-FX
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
