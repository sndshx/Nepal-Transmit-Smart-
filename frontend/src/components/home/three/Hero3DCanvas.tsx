import { type MutableRefObject, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { NepaliBusMesh, SafaTempoMesh } from './MiniVehicles3D';

interface Hero3DProps {
  dark: boolean;
  mobile: boolean;
  scrollProgressRef: MutableRefObject<number>;
}

const PEAKS = [
  { pos: [-11, 2.2, -16] as [number, number, number], r: 5.5, h: 7.5 },
  { pos: [-4.5, 3.0, -18] as [number, number, number], r: 6.4, h: 9.8 },
  { pos: [3.2, 2.8, -17] as [number, number, number], r: 6.0, h: 9.0 },
  { pos: [10.5, 2.1, -15] as [number, number, number], r: 5.0, h: 7.0 },
  { pos: [-15.5, 1.5, -13] as [number, number, number], r: 4.5, h: 5.8 },
  { pos: [15.5, 1.7, -13] as [number, number, number], r: 4.8, h: 6.2 },
];

const ROUTE_STOPS = [
  { name: 'Kalanki', pos: [-5.5, 0.4, 2.0] as [number, number, number] },
  { name: 'Ratna Park', pos: [0.2, 0.4, 0.4] as [number, number, number] },
  { name: 'Koteshwor', pos: [5.8, 0.4, 1.6] as [number, number, number] },
];

const LUNGTA_COLORS = ['#003893', '#F8FAFC', '#DC143C', '#16A34A', '#F4A300'];

function MountainRange({ dark }: { dark: boolean }) {
  return (
    <group>
      {PEAKS.map((p, i) => (
        <group key={i} position={p.pos}>
          {/* Rock Base */}
          <mesh position={[0, p.h * 0.3, 0]}>
            <coneGeometry args={[p.r, p.h, 7]} />
            <meshStandardMaterial color={dark ? '#1E293B' : '#475569'} flatShading roughness={0.9} />
          </mesh>
          {/* Snow Cap */}
          <mesh position={[0, p.h * 0.62, 0]}>
            <coneGeometry args={[p.r * 0.44, p.h * 0.42, 7]} />
            <meshStandardMaterial color={dark ? '#CBD5E1' : '#FFFFFF'} flatShading roughness={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function InstancedTrees({ count, dark }: { count: number; dark: boolean }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const trunkRef = useRef<THREE.InstancedMesh>(null);

  const positions = useMemo(() => {
    const arr: [number, number, number, number][] = [];
    for (let i = 0; i < count; i++) {
      const x = ((i * 73) % 28) - 14;
      const z = ((i * 41) % 10) - 8.5;
      if (Math.abs(z - 1.2) < 1.6) continue;
      const s = 0.65 + ((i * 19) % 5) * 0.14;
      arr.push([x, 0, z, s]);
    }
    return arr;
  }, [count]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    positions.forEach(([x, y, z, s], idx) => {
      if (meshRef.current) {
        dummy.position.set(x, y + 0.65 * s, z);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        meshRef.current.setMatrixAt(idx, dummy.matrix);
      }
      if (trunkRef.current) {
        dummy.position.set(x, y + 0.15 * s, z);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        trunkRef.current.setMatrixAt(idx, dummy.matrix);
      }
    });
    if (meshRef.current) meshRef.current.instanceMatrix.needsUpdate = true;
    if (trunkRef.current) trunkRef.current.instanceMatrix.needsUpdate = true;
  }, [positions]);

  return (
    <group>
      <instancedMesh ref={meshRef} args={[undefined, undefined, positions.length]}>
        <coneGeometry args={[0.36, 1.0, 6]} />
        <meshStandardMaterial color={dark ? '#064E3B' : '#15803D'} flatShading />
      </instancedMesh>
      <instancedMesh ref={trunkRef} args={[undefined, undefined, positions.length]}>
        <cylinderGeometry args={[0.06, 0.08, 0.3, 5]} />
        <meshStandardMaterial color="#78350F" flatShading />
      </instancedMesh>
    </group>
  );
}

function DriftingClouds({ count, dark }: { count: number; dark: boolean }) {
  const group = useRef<THREE.Group>(null);
  const clouds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: ((i * 6.3) % 26) - 13,
        y: 4.5 + (i % 3) * 1.1,
        z: -8 - (i % 4) * 2.2,
        s: 0.7 + (i % 3) * 0.28,
        speed: 0.18 + (i % 3) * 0.08,
      })),
    [count],
  );

  useFrame((_, dt) => {
    if (!group.current) return;
    group.current.children.forEach((child, i) => {
      const c = clouds[i];
      if (!c) return;
      child.position.x += c.speed * dt;
      if (child.position.x > 14) child.position.x = -14;
    });
  });

  return (
    <group ref={group}>
      {clouds.map((c, i) => (
        <group key={i} position={[c.x, c.y, c.z]} scale={c.s}>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[0.6, 8, 6]} />
            <meshStandardMaterial color={dark ? '#334155' : '#FFFFFF'} transparent opacity={dark ? 0.35 : 0.85} flatShading />
          </mesh>
          <mesh position={[0.55, -0.1, 0]}>
            <sphereGeometry args={[0.45, 8, 6]} />
            <meshStandardMaterial color={dark ? '#334155' : '#FFFFFF'} transparent opacity={dark ? 0.35 : 0.85} flatShading />
          </mesh>
          <mesh position={[-0.5, -0.12, 0]}>
            <sphereGeometry args={[0.42, 8, 6]} />
            <meshStandardMaterial color={dark ? '#334155' : '#FFFFFF'} transparent opacity={dark ? 0.35 : 0.85} flatShading />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function PrayerFlags3D() {
  const flagsRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!flagsRef.current) return;
    const t = clock.getElapsedTime();
    flagsRef.current.children.forEach((child, i) => {
      child.rotation.x = Math.sin(t * 2.6 + i * 0.5) * 0.22;
      child.rotation.z = Math.cos(t * 2.0 + i * 0.4) * 0.08;
    });
  });

  return (
    <group position={[0, 2.0, -3.4]}>
      {/* Two Poles */}
      <mesh position={[-4.5, -1.0, 0]}>
        <cylinderGeometry args={[0.04, 0.05, 2.2, 6]} />
        <meshStandardMaterial color="#78350F" />
      </mesh>
      <mesh position={[4.5, -1.0, 0]}>
        <cylinderGeometry args={[0.04, 0.05, 2.2, 6]} />
        <meshStandardMaterial color="#78350F" />
      </mesh>
      {/* Waving Flags */}
      <group ref={flagsRef}>
        {Array.from({ length: 15 }, (_, i) => {
          const x = -4.1 + i * 0.58;
          const sag = -Math.sin((i / 14) * Math.PI) * 0.35;
          return (
            <mesh key={i} position={[x, sag, 0]}>
              <planeGeometry args={[0.38, 0.26]} />
              <meshStandardMaterial color={LUNGTA_COLORS[i % 5]} side={THREE.DoubleSide} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

function NightSky() {
  const positions = useMemo(() => {
    const arr = new Float32Array(260 * 3);
    for (let i = 0; i < 260; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 36;
      arr[i * 3 + 1] = 2 + Math.random() * 12;
      arr[i * 3 + 2] = -20 + Math.random() * 10;
    }
    return arr;
  }, []);

  return (
    <group>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#F8FAFC" size={0.09} sizeAttenuation />
      </points>
      {/* Glowing Moon */}
      <mesh position={[8.5, 7.2, -16]}>
        <sphereGeometry args={[0.9, 16, 16]} />
        <meshStandardMaterial color="#FEF08A" emissive="#FDE047" emissiveIntensity={1.4} />
      </mesh>
    </group>
  );
}

function SceneContent({ dark, mobile, scrollProgressRef }: Hero3DProps) {
  const { camera } = useThree();
  const pointer = useRef({ x: 0, y: 0 });
  const busRef = useRef<THREE.Group>(null);
  const tempoRef = useRef<THREE.Group>(null);

  const roadCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(-12, 0.05, 2.2),
          new THREE.Vector3(-5.5, 0.05, 2.0),
          new THREE.Vector3(0.2, 0.05, 0.4),
          new THREE.Vector3(5.8, 0.05, 1.6),
          new THREE.Vector3(12, 0.05, 0.8),
        ],
        false,
      ),
    [],
  );

  const routeTubeCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(-5.5, 0.55, 2.0),
          new THREE.Vector3(-2.5, 0.85, 1.0),
          new THREE.Vector3(0.2, 0.55, 0.4),
          new THREE.Vector3(3.1, 0.9, 1.1),
          new THREE.Vector3(5.8, 0.55, 1.6),
        ],
        false,
      ),
    [],
  );

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    // Bus & Tempo driving loop
    const p1 = (t * 0.065) % 1;
    const p2 = (t * 0.05 + 0.45) % 1;

    if (busRef.current) {
      const pos = roadCurve.getPointAt(p1);
      const tan = roadCurve.getTangentAt(p1);
      busRef.current.position.set(pos.x, pos.y + Math.sin(t * 4) * 0.015, pos.z);
      busRef.current.rotation.y = Math.atan2(-tan.z, tan.x);
    }
    if (tempoRef.current) {
      const pos = roadCurve.getPointAt(p2);
      const tan = roadCurve.getTangentAt(p2);
      tempoRef.current.position.set(pos.x, pos.y + Math.sin(t * 4.5 + 1) * 0.012, pos.z + 0.6);
      tempoRef.current.rotation.y = Math.atan2(-tan.z, tan.x);
    }

    // 3D-2 Scroll-driven camera glide + subtle parallax
    const s = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
    const targetX = THREE.MathUtils.lerp(0, 1.4, s) + pointer.current.x * (mobile ? 0.15 : 0.65);
    const targetY = THREE.MathUtils.lerp(3.2, 1.55, s) - pointer.current.y * (mobile ? 0.1 : 0.35);
    const targetZ = THREE.MathUtils.lerp(10.5, 4.8, s);

    camera.position.lerp(new THREE.Vector3(targetX, targetY, targetZ), 0.06);
    camera.lookAt(THREE.MathUtils.lerp(0, 0.8, s), THREE.MathUtils.lerp(1.1, 0.6, s), THREE.MathUtils.lerp(-2, 1.0, s));
  });

  return (
    <>
      <color attach="background" args={[dark ? '#070C1A' : '#FCE7D2']} />
      <fog attach="fog" args={[dark ? '#070C1A' : '#FCE7D2', 14, 34]} />

      <ambientLight intensity={dark ? 0.45 : 0.85} />
      <directionalLight position={[8, 12, 6]} intensity={dark ? 0.7 : 1.35} color={dark ? '#93C5FD' : '#FFF7ED'} />
      <pointLight position={[-6, 4, 2]} intensity={0.8} color="#F4A300" />

      {dark && <NightSky />}
      <MountainRange dark={dark} />

      {/* Valley Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -4]}>
        <planeGeometry args={[48, 32]} />
        <meshStandardMaterial color={dark ? '#0B162C' : '#1E3A2F'} roughness={0.95} />
      </mesh>

      {/* Winding Road */}
      <mesh position={[0, 0.01, 1.3]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 1.9]} />
        <meshStandardMaterial color={dark ? '#1E293B' : '#334155'} roughness={0.8} />
      </mesh>

      {/* Glowing 3D Route Tube */}
      <mesh>
        <tubeGeometry args={[routeTubeCurve, 40, 0.045, 8, false]} />
        <meshStandardMaterial color="#F4A300" emissive="#DC143C" emissiveIntensity={1.6} />
      </mesh>

      {/* Pulsing Route Stop Pins */}
      {ROUTE_STOPS.map((stop) => (
        <group key={stop.name} position={stop.pos}>
          <mesh position={[0, 0.35, 0]}>
            <coneGeometry args={[0.16, 0.45, 8]} />
            <meshStandardMaterial color="#DC143C" emissive="#DC143C" emissiveIntensity={0.6} flatShading />
          </mesh>
          <mesh position={[0, 0.62, 0]}>
            <sphereGeometry args={[0.14, 10, 10]} />
            <meshStandardMaterial color="#F4A300" emissive="#F4A300" emissiveIntensity={0.8} />
          </mesh>
          {!mobile && (
            <Html position={[0, 0.95, 0]} center distanceFactor={10} style={{ pointerEvents: 'none' }}>
              <span className="whitespace-nowrap rounded-full border border-white/30 bg-navy/80 px-2.5 py-0.5 text-[10px] font-bold text-white shadow backdrop-blur-md">
                {stop.name}
              </span>
            </Html>
          )}
        </group>
      ))}

      {/* Low-poly city blocks in dark mode for glowing windows */}
      {[-7, -3.5, 3.8, 7.2].map((bx, i) => (
        <mesh key={i} position={[bx, 0.6 + (i % 2) * 0.4, -1.6]}>
          <boxGeometry args={[1.1, 1.2 + (i % 2) * 0.8, 1.0]} />
          <meshStandardMaterial
            color={dark ? '#1E293B' : '#CBD5E1'}
            emissive={dark ? '#F4A300' : '#000000'}
            emissiveIntensity={dark ? 0.22 : 0}
            flatShading
          />
        </mesh>
      ))}

      <InstancedTrees count={mobile ? 18 : 42} dark={dark} />
      <DriftingClouds count={mobile ? 4 : 8} dark={dark} />
      <PrayerFlags3D />

      <group ref={busRef}>
        <NepaliBusMesh scale={0.72} headlightsOn={dark} />
      </group>
      <group ref={tempoRef}>
        <SafaTempoMesh scale={0.62} headlightsOn={dark} />
      </group>
    </>
  );
}

export default function Hero3DCanvas(props: Hero3DProps) {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 3.2, 10.5], fov: 46 }} gl={{ antialias: true, powerPreference: 'high-performance' }}>
      <SceneContent {...props} />
    </Canvas>
  );
}
