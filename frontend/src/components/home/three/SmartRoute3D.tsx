import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { NepaliBusMesh } from './MiniVehicles3D';

export type RouteMode = 'best' | 'cheapest' | 'fastest';

interface SmartRoute3DProps {
  activeMode: RouteMode;
  dark: boolean;
}

const ROUTE_CONFIG: Record<RouteMode, { color: string; cam: [number, number, number]; pts: [number, number, number][] }> = {
  best: {
    color: '#DC143C',
    cam: [0, 4.4, 5.4],
    pts: [
      [-2.8, 0.2, 1.2],
      [-1.0, 0.35, 0.5],
      [0.6, 0.35, -0.3],
      [2.6, 0.2, -1.1],
    ],
  },
  cheapest: {
    color: '#16A34A',
    cam: [-2.2, 4.0, 5.0],
    pts: [
      [-2.8, 0.2, 1.2],
      [-1.6, 0.3, -1.0],
      [0.8, 0.3, -1.5],
      [2.6, 0.2, -1.1],
    ],
  },
  fastest: {
    color: '#F4A300',
    cam: [2.2, 4.0, 5.0],
    pts: [
      [-2.8, 0.2, 1.2],
      [-0.2, 0.45, 1.3],
      [1.7, 0.4, 0.4],
      [2.6, 0.2, -1.1],
    ],
  },
};

const BLOCKS = [
  [-2.0, -0.4, 0.6, 0.7],
  [-0.9, 1.2, 0.5, 0.5],
  [0.2, -0.9, 0.6, 0.9],
  [1.4, 1.1, 0.7, 0.6],
  [2.1, -0.2, 0.5, 0.8],
  [-1.5, -1.5, 0.5, 0.5],
  [0.8, 0.3, 0.55, 1.1],
];

function RouteTableScene({ activeMode, dark }: SmartRoute3DProps) {
  const { camera } = useThree();
  const busRef = useRef<THREE.Group>(null);

  const curves = useMemo(() => {
    return (Object.keys(ROUTE_CONFIG) as RouteMode[]).reduce(
      (acc, k) => {
        acc[k] = new THREE.CatmullRomCurve3(ROUTE_CONFIG[k].pts.map((p) => new THREE.Vector3(...p)));
        return acc;
      },
      {} as Record<RouteMode, THREE.CatmullRomCurve3>,
    );
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const activeCurve = curves[activeMode];
    const p = (t * 0.22) % 1;
    if (busRef.current) {
      const pos = activeCurve.getPointAt(p);
      const tan = activeCurve.getTangentAt(p);
      busRef.current.position.copy(pos);
      busRef.current.rotation.y = Math.atan2(-tan.z, tan.x);
    }

    const targetCam = new THREE.Vector3(...ROUTE_CONFIG[activeMode].cam);
    camera.position.lerp(targetCam, 0.04);
    camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <ambientLight intensity={dark ? 0.6 : 0.9} />
      <directionalLight position={[4, 8, 4]} intensity={1.1} />
      <pointLight position={[0, 3, 0]} intensity={0.8} color={ROUTE_CONFIG[activeMode].color} />

      {/* Tilted Dark Glass Map Table */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
        <boxGeometry args={[7.2, 4.4, 0.14]} />
        <meshStandardMaterial color={dark ? '#0B1220' : '#1E293B'} roughness={0.25} metalness={0.5} />
      </mesh>
      <gridHelper args={[7, 14, '#334155', '#1E293B']} position={[0, 0.03, 0]} />

      {/* Extruded Kathmandu City Blocks */}
      {BLOCKS.map(([x, z, w, h], i) => (
        <mesh key={i} position={[x, h / 2, z]}>
          <boxGeometry args={[w, h, w]} />
          <meshStandardMaterial color={dark ? '#1E293B' : '#475569'} flatShading />
        </mesh>
      ))}

      {/* Three Route Tubes */}
      {(Object.keys(ROUTE_CONFIG) as RouteMode[]).map((k) => {
        const isActive = k === activeMode;
        return (
          <mesh key={k}>
            <tubeGeometry args={[curves[k], 32, isActive ? 0.075 : 0.03, 8, false]} />
            <meshStandardMaterial
              color={ROUTE_CONFIG[k].color}
              emissive={ROUTE_CONFIG[k].color}
              emissiveIntensity={isActive ? 1.8 : 0.2}
              transparent
              opacity={isActive ? 1 : 0.35}
            />
          </mesh>
        );
      })}

      {/* Moving Bus */}
      <group ref={busRef}>
        <NepaliBusMesh scale={0.38} headlightsOn />
      </group>

      <OrbitControls enableZoom={false} enablePan={false} maxPolarAngle={Math.PI / 2.3} minPolarAngle={Math.PI / 5} />
    </>
  );
}

export default function SmartRoute3D(props: SmartRoute3DProps) {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 4.4, 5.4], fov: 42 }}>
      <RouteTableScene {...props} />
    </Canvas>
  );
}
