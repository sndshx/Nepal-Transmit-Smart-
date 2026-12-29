import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import type * as THREE from 'three';

export type FloatingIconKind = 'ticket' | 'pin' | 'clock' | 'seat' | 'wallet' | 'shield';

function IconGeometry({ kind }: { kind: FloatingIconKind }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.rotation.y = t * 0.9;
    ref.current.position.y = Math.sin(t * 2.2) * 0.08;
  });

  return (
    <group ref={ref}>
      {kind === 'pin' && (
        <group>
          <mesh position={[0, 0.28, 0]}>
            <sphereGeometry args={[0.36, 12, 12]} />
            <meshStandardMaterial color="#DC143C" emissive="#DC143C" emissiveIntensity={0.35} flatShading />
          </mesh>
          <mesh position={[0, -0.22, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.28, 0.55, 10]} />
            <meshStandardMaterial color="#DC143C" flatShading />
          </mesh>
        </group>
      )}
      {kind === 'wallet' && (
        <group rotation={[0.2, 0.3, 0]}>
          <mesh>
            <boxGeometry args={[0.82, 0.56, 0.24]} />
            <meshStandardMaterial color="#F4A300" emissive="#F4A300" emissiveIntensity={0.25} flatShading />
          </mesh>
          <mesh position={[0.24, 0, 0.14]}>
            <boxGeometry args={[0.28, 0.2, 0.08]} />
            <meshStandardMaterial color="#003893" flatShading />
          </mesh>
        </group>
      )}
      {kind === 'seat' && (
        <group>
          <mesh position={[0, -0.15, 0.08]}>
            <boxGeometry args={[0.64, 0.16, 0.56]} />
            <meshStandardMaterial color="#003893" flatShading />
          </mesh>
          <mesh position={[0, 0.22, -0.14]}>
            <boxGeometry args={[0.64, 0.65, 0.16]} />
            <meshStandardMaterial color="#3B82F6" emissive="#003893" emissiveIntensity={0.3} flatShading />
          </mesh>
        </group>
      )}
      {kind === 'clock' && (
        <group>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.45, 0.45, 0.16, 16]} />
            <meshStandardMaterial color="#F4A300" emissive="#F4A300" emissiveIntensity={0.25} flatShading />
          </mesh>
          <mesh position={[0, 0.12, 0.1]}>
            <boxGeometry args={[0.06, 0.26, 0.04]} />
            <meshStandardMaterial color="#0F172A" />
          </mesh>
          <mesh position={[0.1, 0, 0.1]}>
            <boxGeometry args={[0.2, 0.06, 0.04]} />
            <meshStandardMaterial color="#DC143C" />
          </mesh>
        </group>
      )}
      {kind === 'ticket' && (
        <group rotation={[0.15, 0, 0.2]}>
          <mesh>
            <boxGeometry args={[0.88, 0.48, 0.08]} />
            <meshStandardMaterial color="#16A34A" emissive="#16A34A" emissiveIntensity={0.25} flatShading />
          </mesh>
          <mesh position={[0, 0, 0.05]}>
            <boxGeometry args={[0.56, 0.22, 0.02]} />
            <meshStandardMaterial color="#F8FAFC" />
          </mesh>
        </group>
      )}
      {kind === 'shield' && (
        <group>
          <mesh>
            <octahedronGeometry args={[0.48, 0]} />
            <meshStandardMaterial color="#DC143C" emissive="#F4A300" emissiveIntensity={0.25} flatShading />
          </mesh>
        </group>
      )}
    </group>
  );
}

export default function FloatingIcon3D({ kind }: { kind: FloatingIconKind }) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0.2, 2.2], fov: 40 }} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={0.9} />
      <directionalLight position={[2, 3, 2]} intensity={1.3} />
      <IconGeometry kind={kind} />
    </Canvas>
  );
}
