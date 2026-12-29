import { useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { NEPAL_CITIES_STATS } from '@/mocks/homeData';

interface NepalMap3DProps {
  dark: boolean;
  onSelectCity?: (name: string) => void;
}

function createBeltShape(pts: [number, number][]) {
  const s = new THREE.Shape();
  s.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
  s.closePath();
  return s;
}

function MapGeometry({ dark, onSelectCity }: NepalMap3DProps) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const teraiGeo = useMemo(() => {
    const s = createBeltShape([
      [-2.4, -0.1], [-1.5, -0.25], [-0.4, -0.45], [0.6, -0.7], [1.9, -0.95], [2.2, -0.6], [1.2, -0.35], [-0.3, -0.05], [-1.9, 0.25],
    ]);
    return new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 });
  }, []);

  const hillGeo = useMemo(() => {
    const s = createBeltShape([
      [-2.1, 0.22], [-0.4, -0.08], [1.2, -0.38], [2.25, -0.58], [2.1, -0.15], [0.9, 0.12], [-0.5, 0.45], [-1.8, 0.65],
    ]);
    return new THREE.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 });
  }, []);

  const himalGeo = useMemo(() => {
    const s = createBeltShape([
      [-1.85, 0.62], [-0.5, 0.42], [0.9, 0.1], [2.15, -0.18], [1.95, 0.2], [0.7, 0.48], [-0.6, 0.85], [-1.6, 0.98],
    ]);
    return new THREE.ExtrudeGeometry(s, { depth: 0.58, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 });
  }, []);

  return (
    <>
      <ambientLight intensity={dark ? 0.6 : 0.95} />
      <directionalLight position={[4, 7, 5]} intensity={1.2} />
      <group rotation={[-Math.PI / 2.6, 0, 0]} position={[0, -0.1, 0]}>
        <mesh geometry={teraiGeo}>
          <meshStandardMaterial color="#16A34A" flatShading roughness={0.65} />
        </mesh>
        <mesh geometry={hillGeo} position={[0, 0, 0.04]}>
          <meshStandardMaterial color="#0284C7" flatShading roughness={0.6} />
        </mesh>
        <mesh geometry={himalGeo} position={[0, 0, 0.08]}>
          <meshStandardMaterial color={dark ? '#E2E8F0' : '#F8FAFC'} flatShading roughness={0.5} />
        </mesh>

        {NEPAL_CITIES_STATS.map((city) => {
          const z = city.belt === 'Hilly' ? 0.52 : 0.34;
          const isHov = hovered === city.name;
          return (
            <group
              key={city.name}
              position={[city.x, city.y, z]}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHovered(city.name);
              }}
              onPointerOut={() => setHovered(null)}
              onClick={() => onSelectCity?.(city.name)}
            >
              <mesh position={[0, 0, 0.12]}>
                <sphereGeometry args={[isHov ? 0.11 : 0.08, 12, 12]} />
                <meshStandardMaterial
                  color={city.live ? '#10B981' : '#F4A300'}
                  emissive={city.live ? '#10B981' : '#F4A300'}
                  emissiveIntensity={1.2}
                />
              </mesh>
              <mesh rotation={[0, 0, 0]} position={[0, 0, 0.03]}>
                <ringGeometry args={[0.1, 0.16, 16]} />
                <meshBasicMaterial color={city.live ? '#10B981' : '#F4A300'} side={THREE.DoubleSide} transparent opacity={0.75} />
              </mesh>
              {isHov && (
                <Html position={[0, 0, 0.32]} center style={{ pointerEvents: 'none' }}>
                  <div className="whitespace-nowrap rounded-xl border border-white/25 bg-navy/90 px-3 py-1.5 text-xs font-bold text-white shadow-lg backdrop-blur-md">
                    {city.name} · {city.live ? 'Live' : 'Coming soon'}
                  </div>
                </Html>
              )}
            </group>
          );
        })}
      </group>

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate={!dragging}
        autoRotateSpeed={0.85}
        onStart={() => setDragging(true)}
        onEnd={() => setDragging(false)}
      />
    </>
  );
}

export default function NepalMap3D(props: NepalMap3DProps) {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 1.4, 4.6], fov: 42 }} gl={{ alpha: true }}>
      <MapGeometry {...props} />
    </Canvas>
  );
}
