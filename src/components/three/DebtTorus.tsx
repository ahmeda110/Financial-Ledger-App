import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const TorusMesh: React.FC<{ paidPct: number; theme: 'dark' | 'light' }> = ({ paidPct, theme }) => {
  const torusRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const isDark = theme === 'dark';

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (torusRef.current) {
      torusRef.current.rotation.x = t * 0.3;
      torusRef.current.rotation.y = t * 0.2;
    }
    if (innerRef.current) {
      innerRef.current.rotation.x = -t * 0.2;
      innerRef.current.rotation.z = t * 0.15;
    }
  });

  const paidColor  = isDark ? '#00f5c4' : '#007a60';
  const debtColor  = isDark ? '#ff4d6d' : '#d92b4b';

  return (
    <>
      <ambientLight intensity={isDark ? 0.2 : 0.5} />
      <pointLight position={[2, 2, 2]} intensity={isDark ? 1.5 : 0.8} color={paidColor} />
      <pointLight position={[-2, -1, -2]} intensity={isDark ? 0.6 : 0.3} color={debtColor} />

      {/* Main torus — debt remaining */}
      <mesh ref={torusRef}>
        <torusGeometry args={[1, 0.35, 16, 100]} />
        <meshPhongMaterial
          color={isDark ? '#1a0a0a' : '#f0e0e0'}
          emissive={debtColor}
          emissiveIntensity={isDark ? 0.15 : 0.08}
          shininess={100}
          transparent opacity={0.9}
        />
      </mesh>

      {/* Inner torus — paid off */}
      <mesh ref={innerRef}>
        <torusGeometry args={[0.55, 0.12, 8, 60]} />
        <meshPhongMaterial
          color={paidColor}
          emissive={paidColor}
          emissiveIntensity={isDark ? 0.4 : 0.2}
          shininess={200}
        />
      </mesh>
    </>
  );
};

const DebtTorus: React.FC<{ paidPct: number; theme: 'dark' | 'light'; size?: number }> = ({
  paidPct, theme, size = 180,
}) => (
  <div style={{ width: size, height: size }}>
    <Canvas camera={{ position: [0, 0, 3.5], fov: 40 }} style={{ background: 'transparent' }} gl={{ alpha: true }}>
      <TorusMesh paidPct={paidPct} theme={theme} />
    </Canvas>
  </div>
);

export default DebtTorus;
