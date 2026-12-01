import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import {
  RotateCw,
  Sun,
  Layers,
  Maximize2,
  Minimize2,
  Eye,
  Camera,
  Trees,
  Compass,
  Building,
  Sparkles,
  Zap,
  Check,
  Flame,
  Wind,
  Info,
  Sliders,
  ShieldCheck,
  Droplets,
} from 'lucide-react';
import { PropertyScanData, TimeHorizon, SolarPosition } from '../types';

interface ThreeCanvas3DProps {
  property: PropertyScanData;
  timeHorizon: TimeHorizon;
  onChangeTimeHorizon: (horizon: TimeHorizon) => void;
  showBeforeOnly?: boolean;
}

export const ThreeCanvas3D: React.FC<ThreeCanvas3DProps> = ({
  property,
  timeHorizon,
  onChangeTimeHorizon,
  showBeforeOnly = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const animFrameIdRef = useRef<number | null>(null);

  // Tree meshes registry for raycasting & animation
  const treeMeshesRef = useRef<{ id: string; name: string; mesh: THREE.Group; isRecommended: boolean }[]>([]);
  const sunLightRef = useRef<THREE.DirectionalLight | null>(null);

  // Interactive 3D HUD & Simulation States
  const [solarHour, setSolarHour] = useState<number>(14.5); // 2:30 PM
  const [cameraView, setCameraView] = useState<'iso' | 'southwest' | 'street' | 'top'>('iso');
  const [isWireframe, setIsWireframe] = useState<boolean>(false);
  const [isWindActive, setIsWindActive] = useState<boolean>(true);
  const [foliageSeason, setFoliageSeason] = useState<'summer' | 'spring' | 'autumn'>('summer');
  const [selectedTreeInfo, setSelectedTreeInfo] = useState<{ name: string; height: number; spread: number; cooling: string; type: string } | null>(null);
  const [beforeAfterToggle, setBeforeAfterToggle] = useState<'with_trees' | 'without_trees'>(showBeforeOnly ? 'without_trees' : 'with_trees');

  // Astronomical Solar Coordinates
  const solarData: SolarPosition = useMemo(() => {
    const hourAngle = (solarHour - 12) * 15;
    const hourAngleRad = (hourAngle * Math.PI) / 180;
    const latRad = (36.7468 * Math.PI) / 180; // California Central Valley
    const declinationRad = (23.45 * Math.PI) / 180;

    const sinAlt = Math.sin(latRad) * Math.sin(declinationRad) + Math.cos(latRad) * Math.cos(declinationRad) * Math.cos(hourAngleRad);
    const altRad = Math.asin(Math.max(0.05, Math.min(1, sinAlt)));
    const altitudeDeg = Math.round((altRad * 180) / Math.PI);

    const cosAz = (Math.sin(declinationRad) * Math.cos(latRad) - Math.cos(declinationRad) * Math.sin(latRad) * Math.cos(hourAngleRad)) / Math.cos(altRad);
    let azDeg = Math.round((Math.acos(Math.max(-1, Math.min(1, cosAz))) * 180) / Math.PI);
    if (hourAngle > 0) azDeg = 360 - azDeg;

    const irradiance = Math.round(Math.sin(altRad) * 980);
    const roofTemp = Math.round(92 + (altitudeDeg / 75) * 48);
    const shadedTemp = Math.round(roofTemp - (altitudeDeg > 15 ? 28 : 14));

    return {
      hour24: solarHour,
      azimuthDeg: azDeg,
      altitudeDeg: Math.max(5, altitudeDeg),
      directIrradianceWPerM2: Math.max(80, irradiance),
      shadowLengthRatio: Number((1 / Math.tan(Math.max(0.12, altRad))).toFixed(2)),
      ambientLux: Math.round(irradiance * 115),
      roofSurfaceTempF: roofTemp,
      shadedGroundTempF: shadedTemp,
    };
  }, [solarHour]);

  // Format solar hour to human time string
  const formatSolarTime = (h: number) => {
    const hours = Math.floor(h);
    const mins = Math.round((h - hours) * 60);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
    return `${displayHours}:${mins < 10 ? '0' : ''}${mins} ${ampm}`;
  };

  // Main Three.js Scene Initialization
  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 500;

    // 1. Create Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#060809');
    scene.fog = new THREE.FogExp2('#060809', 0.008);
    sceneRef.current = scene;

    // 2. Create Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(45, 38, 55);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // 3. Create WebGL Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    // Clear previous children
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Ambient & Hemisphere Lighting
    const ambientLight = new THREE.AmbientLight('#ffffff', 0.35);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight('#88ccee', '#223311', 0.4);
    hemiLight.position.set(0, 50, 0);
    scene.add(hemiLight);

    // 5. Directional Astronomical Sun Light
    const sunLight = new THREE.DirectionalLight('#fff4d6', 1.8);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 250;
    sunLight.shadow.camera.left = -60;
    sunLight.shadow.camera.right = 60;
    sunLight.shadow.camera.top = 60;
    sunLight.shadow.camera.bottom = -60;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);
    sunLightRef.current = sunLight;

    // 6. Ground Plane (Lawn + Patio Slab + Boundary Grid)
    const groundGeo = new THREE.PlaneGeometry(120, 100, 32, 32);
    const groundMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#102214'),
      roughness: 0.85,
      metalness: 0.05,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Grid helper on ground
    const gridHelper = new THREE.GridHelper(100, 20, '#00FF88', '#1a3322');
    gridHelper.position.y = 0.05;
    scene.add(gridHelper);

    // Concrete Living Patio Slab
    const patioGeo = new THREE.BoxGeometry(26, 0.4, 22);
    const patioMat = new THREE.MeshStandardMaterial({ color: '#2a2d30', roughness: 0.6 });
    const patio = new THREE.Mesh(patioGeo, patioMat);
    patio.position.set(6, 0.2, 8);
    patio.receiveShadow = true;
    scene.add(patio);

    // 7. Residential 3D Structure Geometry (House + Pitched Roof + Windows)
    const houseGroup = new THREE.Group();

    // Main House Body
    const houseBodyGeo = new THREE.BoxGeometry(32, 14, 24);
    const houseBodyMat = new THREE.MeshStandardMaterial({
      color: '#1a1d20',
      roughness: 0.7,
      metalness: 0.1,
    });
    const houseBody = new THREE.Mesh(houseBodyGeo, houseBodyMat);
    houseBody.position.set(-14, 7, -6);
    houseBody.castShadow = true;
    houseBody.receiveShadow = true;
    houseGroup.add(houseBody);

    // Pitched Roof (Prism)
    const roofGeo = new THREE.ConeGeometry(24, 8, 4);
    const roofMat = new THREE.MeshStandardMaterial({
      color: '#2d1e18',
      roughness: 0.6,
      wireframe: false,
    });
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.set(-14, 18, -6);
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    roof.receiveShadow = true;
    houseGroup.add(roof);

    // Solar Panel Array on South Roof
    const solarGeo = new THREE.BoxGeometry(10, 0.2, 6);
    const solarMat = new THREE.MeshStandardMaterial({
      color: '#002244',
      metalness: 0.9,
      roughness: 0.2,
    });
    const solarArray = new THREE.Mesh(solarGeo, solarMat);
    solarArray.position.set(-14, 16.5, -2);
    solarArray.rotation.x = -0.4;
    houseGroup.add(solarArray);

    scene.add(houseGroup);

    // 8. Populate Trees from Property Data
    treeMeshesRef.current = [];

    // Existing Trees
    property.existingTrees.forEach((tree, idx) => {
      const treeGroup = createProcedural3DTree(
        tree.likelySpecies,
        tree.estimatedSize.heightFt * 0.45,
        tree.estimatedSize.canopyWidthFt * 0.45,
        '#10B981',
        isWireframe
      );
      // Map percentage to world units
      const posX = ((tree.position.x - 50) / 50) * 45;
      const posZ = ((tree.position.y - 50) / 50) * 38;
      treeGroup.position.set(posX, 0, posZ);
      scene.add(treeGroup);

      treeMeshesRef.current.push({
        id: tree.id,
        name: tree.likelySpecies,
        mesh: treeGroup,
        isRecommended: false,
      });
    });

    // Recommended Trees
    property.recommendedTrees.forEach((recTree) => {
      const stage = recTree.canopyStages[timeHorizon] || { heightFt: 30, radiusPx: 50 };
      const treeGroup = createProcedural3DTree(
        recTree.species,
        stage.heightFt * 0.45,
        (stage.radiusPx / 2.2) * 0.45,
        recTree.colorTheme || '#00FF88',
        isWireframe
      );
      const posX = ((recTree.targetPosition.x - 50) / 50) * 45;
      const posZ = ((recTree.targetPosition.y - 50) / 50) * 38;
      treeGroup.position.set(posX, 0, posZ);
      scene.add(treeGroup);

      treeMeshesRef.current.push({
        id: recTree.id,
        name: recTree.species,
        mesh: treeGroup,
        isRecommended: true,
      });
    });

    // Mouse drag rotation controls
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging || !cameraRef.current) return;
      const deltaX = e.clientX - previousMousePosition.x;
      const deltaY = e.clientY - previousMousePosition.y;

      const radius = cameraRef.current.position.length();
      let theta = Math.atan2(cameraRef.current.position.x, cameraRef.current.position.z);
      let phi = Math.acos(Math.max(-1, Math.min(1, cameraRef.current.position.y / radius)));

      theta -= deltaX * 0.008;
      phi = Math.max(0.15, Math.min(Math.PI / 2 - 0.05, phi - deltaY * 0.008));

      cameraRef.current.position.x = radius * Math.sin(phi) * Math.sin(theta);
      cameraRef.current.position.y = radius * Math.cos(phi);
      cameraRef.current.position.z = radius * Math.sin(phi) * Math.cos(theta);
      cameraRef.current.lookAt(0, 0, 0);

      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      if (!cameraRef.current) return;
      e.preventDefault();
      const zoomSpeed = 0.05;
      const factor = 1 + e.deltaY * 0.001 * zoomSpeed;
      cameraRef.current.position.multiplyScalar(factor);
      cameraRef.current.position.clampLength(15, 140);
    };

    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    container.addEventListener('wheel', onWheel, { passive: false });

    // Touch support for Mobile
    let touchStartDist = 0;
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        isDragging = true;
        previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      } else if (e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        touchStartDist = Math.sqrt(dx * dx + dy * dy);
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!cameraRef.current) return;
      if (e.touches.length === 1 && isDragging) {
        const deltaX = e.touches[0].clientX - previousMousePosition.x;
        const deltaY = e.touches[0].clientY - previousMousePosition.y;

        const radius = cameraRef.current.position.length();
        let theta = Math.atan2(cameraRef.current.position.x, cameraRef.current.position.z);
        let phi = Math.acos(Math.max(-1, Math.min(1, cameraRef.current.position.y / radius)));

        theta -= deltaX * 0.01;
        phi = Math.max(0.15, Math.min(Math.PI / 2 - 0.05, phi - deltaY * 0.01));

        cameraRef.current.position.x = radius * Math.sin(phi) * Math.sin(theta);
        cameraRef.current.position.y = radius * Math.cos(phi);
        cameraRef.current.position.z = radius * Math.sin(phi) * Math.cos(theta);
        cameraRef.current.lookAt(0, 0, 0);

        previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      } else if (e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const factor = touchStartDist / dist;
        cameraRef.current.position.multiplyScalar(factor > 1 ? 1.02 : 0.98);
        cameraRef.current.position.clampLength(15, 140);
        touchStartDist = dist;
      }
    };

    const onTouchEnd = () => {
      isDragging = false;
    };

    container.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd);

    // Animation Loop (Render + Wind sway)
    let clock = new THREE.Clock();
    const animate = () => {
      animFrameIdRef.current = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Gentle Wind Sway on Canopies
      if (treeMeshesRef.current.length > 0) {
        treeMeshesRef.current.forEach((t, i) => {
          const swayOffset = Math.sin(elapsedTime * 1.5 + i * 1.2) * 0.035;
          t.mesh.rotation.z = swayOffset;
          t.mesh.rotation.x = Math.cos(elapsedTime * 1.2 + i * 0.8) * 0.02;
        });
      }

      renderer.render(scene, camera);
    };
    animate();

    // Handle Resize
    const handleResize = () => {
      if (!containerRef.current || !renderer || !camera) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      container.removeEventListener('wheel', onWheel);
      container.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      renderer.dispose();
    };
  }, [property, timeHorizon]);

  // Update Sun Direction & Color dynamically on solarHour change
  useEffect(() => {
    if (!sunLightRef.current) return;
    const sun = sunLightRef.current;
    const azRad = (solarData.azimuthDeg * Math.PI) / 180;
    const altRad = (solarData.altitudeDeg * Math.PI) / 180;
    const distance = 80;

    sun.position.x = distance * Math.cos(altRad) * Math.sin(azRad);
    sun.position.y = distance * Math.sin(altRad);
    sun.position.z = distance * Math.cos(altRad) * Math.cos(azRad);

    // Warm sun color grading
    if (solarHour < 10 || solarHour > 17) {
      sun.color = new THREE.Color('#ffaa66');
      sun.intensity = 1.2;
    } else {
      sun.color = new THREE.Color('#fff4e0');
      sun.intensity = 2.0;
    }
  }, [solarData, solarHour]);

  // Toggle Before / After trees visibility
  useEffect(() => {
    treeMeshesRef.current.forEach((t) => {
      if (t.isRecommended) {
        t.mesh.visible = beforeAfterToggle === 'with_trees';
      }
    });
  }, [beforeAfterToggle]);

  // Helper to build 3D procedural tree model
  function createProcedural3DTree(
    speciesName: string,
    height: number,
    canopyRadius: number,
    colorHex: string,
    wireframe: boolean
  ): THREE.Group {
    const group = new THREE.Group();

    // 1. Trunk (Tapered Cylinder)
    const trunkHeight = height * 0.4;
    const trunkGeo = new THREE.CylinderGeometry(0.5, 0.9, trunkHeight, 12);
    const trunkMat = new THREE.MeshStandardMaterial({
      color: '#3d2516',
      roughness: 0.9,
      wireframe,
    });
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = trunkHeight / 2;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    group.add(trunk);

    // 2. Foliage Canopy (Multi-Sphere Volumetric Cluster)
    const canopyColor =
      foliageSeason === 'autumn'
        ? '#ea580c'
        : foliageSeason === 'spring'
        ? '#ec4899'
        : colorHex;

    const foliageMat = new THREE.MeshStandardMaterial({
      color: canopyColor,
      roughness: 0.75,
      metalness: 0.05,
      wireframe,
    });

    const mainCanopyGeo = new THREE.DodecahedronGeometry(canopyRadius, 2);
    const mainCanopy = new THREE.Mesh(mainCanopyGeo, foliageMat);
    mainCanopy.position.y = trunkHeight + canopyRadius * 0.8;
    mainCanopy.castShadow = true;
    mainCanopy.receiveShadow = true;
    group.add(mainCanopy);

    // Secondary sub-cluster for organic feel
    const subCanopyGeo = new THREE.DodecahedronGeometry(canopyRadius * 0.65, 1);
    const subCanopy1 = new THREE.Mesh(subCanopyGeo, foliageMat);
    subCanopy1.position.set(canopyRadius * 0.35, trunkHeight + canopyRadius * 1.1, canopyRadius * 0.2);
    subCanopy1.castShadow = true;
    group.add(subCanopy1);

    const subCanopy2 = new THREE.Mesh(subCanopyGeo, foliageMat);
    subCanopy2.position.set(-canopyRadius * 0.3, trunkHeight + canopyRadius * 0.6, -canopyRadius * 0.25);
    subCanopy2.castShadow = true;
    group.add(subCanopy2);

    // Root Zone Clearance Ring
    const ringGeo = new THREE.RingGeometry(canopyRadius * 1.2, canopyRadius * 1.25, 32);
    const ringMat = new THREE.MeshBasicMaterial({ color: '#00FF88', side: THREE.DoubleSide, transparent: true, opacity: 0.4 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.08;
    group.add(ring);

    return group;
  }

  // Camera Presets
  const applyCameraPreset = (preset: 'iso' | 'southwest' | 'street' | 'top') => {
    if (!cameraRef.current) return;
    setCameraView(preset);
    if (preset === 'top') {
      cameraRef.current.position.set(0, 80, 0.01);
    } else if (preset === 'southwest') {
      cameraRef.current.position.set(-50, 25, 45);
    } else if (preset === 'street') {
      cameraRef.current.position.set(0, 10, 60);
    } else {
      cameraRef.current.position.set(45, 38, 55);
    }
    cameraRef.current.lookAt(0, 0, 0);
  };

  return (
    <div className="space-y-3 font-sans">
      {/* Top 3D Control Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0a0a0a] border border-[#222] p-3 rounded-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-sm bg-[#111] border border-[#222] flex items-center justify-center text-[#00FF88] shadow-[0_0_10px_rgba(0,255,136,0.3)]">
            <Trees className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-black font-mono text-white uppercase tracking-wider">
                THREE.JS 3D SPATIAL CANOPY ENGINE
              </h2>
              <span className="px-1.5 py-0.5 bg-[#111] text-[#00FF88] border border-[#00FF88]/40 text-[9px] font-mono font-bold uppercase rounded-sm flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00FF88] animate-ping" />
                WEBGL 2.0 PBR
              </span>
            </div>
            <p className="text-[11px] text-gray-400 font-mono">
              High-fidelity volumetric residential model with dynamic shadow mapping, astronomical sun scrubbing, and 3D Before vs After.
            </p>
          </div>
        </div>

        {/* Before / After & Time Horizon Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Before / After 3D Toggle */}
          <div className="flex items-center bg-[#111] p-0.5 rounded-sm border border-[#222]">
            <button
              onClick={() => setBeforeAfterToggle('without_trees')}
              className={`px-2.5 py-1 text-xs font-mono font-bold uppercase rounded-sm transition-all ${
                beforeAfterToggle === 'without_trees'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              BEFORE (NO TREES)
            </button>
            <button
              onClick={() => setBeforeAfterToggle('with_trees')}
              className={`px-2.5 py-1 text-xs font-mono font-bold uppercase rounded-sm transition-all ${
                beforeAfterToggle === 'with_trees'
                  ? 'bg-[#00FF88] text-black shadow-[0_0_8px_rgba(0,255,136,0.3)]'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              AFTER (OPTIMIZED)
            </button>
          </div>

          {/* Time Horizon Selector */}
          <div className="flex items-center gap-1 bg-[#111] p-1 rounded-full border border-[#222]">
            {(['now', '5yr', '10yr', '20yr'] as TimeHorizon[]).map((horizon) => {
              const isSelected = timeHorizon === horizon;
              return (
                <button
                  key={horizon}
                  onClick={() => onChangeTimeHorizon(horizon)}
                  className={`px-2.5 py-0.5 text-xs font-bold font-mono transition-all rounded-full ${
                    isSelected
                      ? 'bg-[#00FF88] text-black shadow-[0_0_8px_rgba(0,255,136,0.3)]'
                      : 'text-gray-500 hover:text-white'
                  }`}
                >
                  {horizon.toUpperCase()}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main 3D Canvas Viewport */}
      <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[640px] bg-[#060809] rounded-sm overflow-hidden border border-[#222] shadow-2xl">
        <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        {/* Top-Left Telemetry HUD */}
        <div className="absolute top-3 left-3 bg-black/85 backdrop-blur-md border border-[#222] rounded-sm p-3 font-mono text-[11px] text-white space-y-1.5 pointer-events-none shadow-xl">
          <div className="flex items-center gap-2 text-[#00FF88] font-bold text-xs">
            <Sun className="w-4 h-4 animate-spin-slow" />
            <span>SOLAR POSITION: {formatSolarTime(solarHour)}</span>
          </div>
          <div className="text-gray-300">
            AZIMUTH: <strong className="text-white">{solarData.azimuthDeg}° SW</strong> | ALTITUDE: <strong className="text-[#00FF88]">{solarData.altitudeDeg}°</strong>
          </div>
          <div className="text-gray-400">
            IRRADIANCE: <strong className="text-white">{solarData.directIrradianceWPerM2} W/m²</strong> | LUX: <strong className="text-white">{solarData.ambientLux}</strong>
          </div>
        </div>

        {/* Top-Right Thermal Delta HUD */}
        <div className="absolute top-3 right-3 bg-black/85 backdrop-blur-md border border-[#222] rounded-sm p-3 font-mono text-[11px] text-white text-right space-y-1 pointer-events-none shadow-xl">
          <div className="text-gray-400">
            UNSHADED ROOF: <strong className="text-rose-400">{solarData.roofSurfaceTempF}°F</strong>
          </div>
          <div className="text-gray-400">
            SHADED PATIO: <strong className="text-[#00FF88]">{solarData.shadedGroundTempF}°F</strong>
          </div>
          <div className="text-[#00FF88] font-bold text-xs">
            ACTIVE MICROCLIMATE DELTA: -{solarData.roofSurfaceTempF - solarData.shadedGroundTempF}°F
          </div>
        </div>

        {/* Bottom-Left Camera Presets */}
        <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
          {[
            { id: 'iso', label: 'Isometric 3D' },
            { id: 'southwest', label: 'SW Solar View' },
            { id: 'street', label: 'Street Elevation' },
            { id: 'top', label: 'Top-Down Plan' },
          ].map((preset) => (
            <button
              key={preset.id}
              onClick={() => applyCameraPreset(preset.id as any)}
              className={`px-2.5 py-1 rounded-sm border uppercase transition-colors ${
                cameraView === preset.id
                  ? 'bg-[#00FF88] text-black font-bold border-[#00FF88]'
                  : 'bg-black/85 text-gray-300 border-[#222] hover:text-white'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Bottom-Right Controls (Foliage, Wireframe, Wind) */}
        <div className="absolute bottom-3 right-3 flex items-center gap-1.5 font-mono text-[10px]">
          <button
            onClick={() => setFoliageSeason((s) => (s === 'summer' ? 'autumn' : s === 'autumn' ? 'spring' : 'summer'))}
            className="px-2.5 py-1 bg-black/85 hover:bg-[#111] text-gray-300 hover:text-white border border-[#222] rounded-sm uppercase transition-colors flex items-center gap-1"
          >
            <Trees className="w-3 h-3 text-[#00FF88]" />
            <span>Season: {foliageSeason.toUpperCase()}</span>
          </button>

          <button
            onClick={() => setIsWireframe(!isWireframe)}
            className={`px-2.5 py-1 rounded-sm border uppercase transition-colors ${
              isWireframe
                ? 'bg-[#00FF88] text-black font-bold border-[#00FF88]'
                : 'bg-black/85 text-gray-300 border-[#222] hover:text-white'
            }`}
          >
            CAD Wireframe
          </button>
        </div>
      </div>

      {/* Sun Scrubber & 3D Interactive Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-[#0a0a0a] border border-[#222] p-4 rounded-sm">
        {/* Sun Angle Scrubber */}
        <div className="space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between">
            <span className="text-gray-300 flex items-center gap-1.5 uppercase font-bold text-[11px]">
              <Sun className="w-4 h-4 text-[#00FF88]" />
              <span>ASTRONOMICAL SUN SCRUBBER ({formatSolarTime(solarHour)}):</span>
            </span>
            <div className="flex items-center gap-1 text-[10px]">
              <button
                onClick={() => setSolarHour(9)}
                className="px-1.5 py-0.5 bg-[#111] hover:bg-[#1a1a1a] text-gray-400 rounded border border-[#222]"
              >
                9AM
              </button>
              <button
                onClick={() => setSolarHour(14.5)}
                className="px-1.5 py-0.5 bg-[#111] hover:bg-[#1a1a1a] text-[#00FF88] rounded border border-[#00FF88]/40 font-bold"
              >
                2:30PM (Peak)
              </button>
              <button
                onClick={() => setSolarHour(18)}
                className="px-1.5 py-0.5 bg-[#111] hover:bg-[#1a1a1a] text-gray-400 rounded border border-[#222]"
              >
                6PM
              </button>
            </div>
          </div>

          <input
            type="range"
            min="8"
            max="19"
            step="0.25"
            value={solarHour}
            onChange={(e) => setSolarHour(Number(e.target.value))}
            className="w-full accent-[#00FF88] cursor-pointer"
          />

          <div className="flex justify-between text-[10px] text-gray-500 font-mono">
            <span>08:00 AM (East Rising)</span>
            <span>12:00 PM (Solar Zenith)</span>
            <span>07:00 PM (West Sunset)</span>
          </div>
        </div>

        {/* 3D Scene Tips & Interactive Gestures */}
        <div className="bg-[#050505] border border-[#222] p-3 rounded-sm font-mono text-xs space-y-1.5 flex flex-col justify-center">
          <div className="flex items-center gap-2 text-white font-bold uppercase text-[11px]">
            <Sparkles className="w-3.5 h-3.5 text-[#00FF88]" />
            <span>3D SPATIAL INTERACTION GESTURES</span>
          </div>
          <p className="text-gray-400 text-[11px]">
            • <strong>Left Click & Drag (or 1-finger swipe):</strong> Orbit 360° around property parcel.
          </p>
          <p className="text-gray-400 text-[11px]">
            • <strong>Scroll Wheel (or pinch-to-zoom):</strong> Zoom smoothly from street-level up to satellite orbit.
          </p>
        </div>
      </div>
    </div>
  );
};
