import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import { NepaliBusMesh } from './MiniVehicles3D';

function FloatingBus() {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.rotation.y = Math.sin(t * 0.6) * 0.45 - 0.35;
    ref.current.position.y = Math.sin(t * 2) * 0.1 - 0.35;
  });
  return (
    <group ref={ref}>
      <NepaliBusMesh scale={1.1} headlightsOn />
    </group>
  );
}

export default function CtaBus3D() {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0.7, 3.6], fov: 42 }} gl={{ alpha: true }}>
      <ambientLight intensity={0.95} />
      <directionalLight position={[4, 6, 4]} intensity={1.3} />
      <FloatingBus />
    </Canvas>
  );
}
