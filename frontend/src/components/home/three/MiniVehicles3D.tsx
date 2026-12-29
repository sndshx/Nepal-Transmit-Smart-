import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';

interface VehicleProps {
  scale?: number;
  headlightsOn?: boolean;
  spinWheels?: boolean;
}

/** Procedural Nepali truck-art bus built from low-poly boxes and cylinders. */
export function NepaliBusMesh({ scale = 1, headlightsOn = true, spinWheels = true }: VehicleProps) {
  const w1 = useRef<THREE.Mesh>(null);
  const w2 = useRef<THREE.Mesh>(null);
  const w3 = useRef<THREE.Mesh>(null);
  const w4 = useRef<THREE.Mesh>(null);

  useFrame((_, dt) => {
    if (!spinWheels) return;
    [w1, w2, w3, w4].forEach((r) => {
      if (r.current) r.current.rotation.z -= dt * 5.5;
    });
  });

  return (
    <group scale={scale}>
      {/* Main Crimson Body */}
      <mesh position={[0, 0.52, 0]} castShadow>
        <boxGeometry args={[2.1, 0.78, 0.88]} />
        <meshStandardMaterial color="#DC143C" flatShading roughness={0.45} />
      </mesh>
      {/* Roof Rack & Marigold Top */}
      <mesh position={[0, 0.96, 0]}>
        <boxGeometry args={[1.8, 0.1, 0.78]} />
        <meshStandardMaterial color="#F4A300" flatShading roughness={0.5} />
      </mesh>
      {/* Deep Blue Lower Skirt */}
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[2.14, 0.16, 0.9]} />
        <meshStandardMaterial color="#003893" flatShading />
      </mesh>
      {/* Truck-art Floral Marigold Stripe */}
      <mesh position={[0, 0.36, 0]}>
        <boxGeometry args={[2.13, 0.08, 0.9]} />
        <meshStandardMaterial color="#F4A300" flatShading />
      </mesh>
      {/* Windows Band */}
      <mesh position={[0.05, 0.65, 0]}>
        <boxGeometry args={[1.85, 0.28, 0.9]} />
        <meshStandardMaterial color="#BAE6FD" flatShading roughness={0.2} metalness={0.2} />
      </mesh>
      {/* Front Windshield */}
      <mesh position={[1.04, 0.62, 0]}>
        <boxGeometry args={[0.05, 0.34, 0.74]} />
        <meshStandardMaterial color="#7DD3FC" flatShading roughness={0.15} />
      </mesh>
      {/* Glowing Headlights */}
      {[-0.28, 0.28].map((z, i) => (
        <mesh key={i} position={[1.07, 0.32, z]}>
          <boxGeometry args={[0.04, 0.1, 0.14]} />
          <meshStandardMaterial
            color="#FEF08A"
            emissive="#FDE047"
            emissiveIntensity={headlightsOn ? 2.2 : 0.3}
          />
        </mesh>
      ))}
      {/* 4 Wheels */}
      {[
        { ref: w1, pos: [-0.62, 0.16, 0.44] as [number, number, number] },
        { ref: w2, pos: [0.62, 0.16, 0.44] as [number, number, number] },
        { ref: w3, pos: [-0.62, 0.16, -0.44] as [number, number, number] },
        { ref: w4, pos: [0.62, 0.16, -0.44] as [number, number, number] },
      ].map((w, idx) => (
        <mesh key={idx} ref={w.ref} position={w.pos} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.18, 0.18, 0.12, 12]} />
          <meshStandardMaterial color="#0F172A" flatShading />
        </mesh>
      ))}
    </group>
  );
}

/** Procedural Green Safa Electric Tempo. */
export function SafaTempoMesh({ scale = 1, headlightsOn = true, spinWheels = true }: VehicleProps) {
  const wf = useRef<THREE.Mesh>(null);
  const wl = useRef<THREE.Mesh>(null);
  const wr = useRef<THREE.Mesh>(null);

  useFrame((_, dt) => {
    if (!spinWheels) return;
    [wf, wl, wr].forEach((r) => {
      if (r.current) r.current.rotation.z -= dt * 6;
    });
  });

  return (
    <group scale={scale}>
      {/* Green Body */}
      <mesh position={[-0.1, 0.42, 0]}>
        <boxGeometry args={[1.35, 0.56, 0.72]} />
        <meshStandardMaterial color="#16A34A" flatShading roughness={0.45} />
      </mesh>
      {/* White Canopy Roof */}
      <mesh position={[-0.08, 0.74, 0]}>
        <boxGeometry args={[1.4, 0.08, 0.74]} />
        <meshStandardMaterial color="#F8FAFC" flatShading />
      </mesh>
      {/* Marigold Trim */}
      <mesh position={[-0.1, 0.22, 0]}>
        <boxGeometry args={[1.37, 0.08, 0.74]} />
        <meshStandardMaterial color="#F4A300" flatShading />
      </mesh>
      {/* Front Nose */}
      <mesh position={[0.68, 0.36, 0]}>
        <boxGeometry args={[0.32, 0.42, 0.56]} />
        <meshStandardMaterial color="#15803D" flatShading />
      </mesh>
      {/* Headlight */}
      <mesh position={[0.85, 0.34, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.04, 10]} />
        <meshStandardMaterial color="#FEF08A" emissive="#FDE047" emissiveIntensity={headlightsOn ? 2 : 0.4} />
      </mesh>
      {/* 3 Wheels */}
      <mesh ref={wf} position={[0.66, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 0.1, 10]} />
        <meshStandardMaterial color="#0F172A" flatShading />
      </mesh>
      <mesh ref={wl} position={[-0.45, 0.14, 0.36]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 0.1, 10]} />
        <meshStandardMaterial color="#0F172A" flatShading />
      </mesh>
      <mesh ref={wr} position={[-0.45, 0.14, -0.36]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 0.1, 10]} />
        <meshStandardMaterial color="#0F172A" flatShading />
      </mesh>
    </group>
  );
}
