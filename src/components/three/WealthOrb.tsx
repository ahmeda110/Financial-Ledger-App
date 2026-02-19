import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface Props {
  value?: number;   // 0-100 — health score drives the color
  size?: number;
}

export const WealthOrb: React.FC<Props> = ({ value = 75, size = 220 }) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    // ── Scene setup ──
    const scene    = new THREE.Scene();
    const camera   = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.z = 3;

    const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
    renderer.setSize(size, size);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);

    // ── Color based on health score ──
    const pct = value / 100;
    const hue = pct * 140; // 0=red, 140=green
    const color = new THREE.Color().setHSL(hue/360, 1, 0.55);
    const colorDim = new THREE.Color().setHSL(hue/360, 0.6, 0.3);

    // ── Particle sphere ──
    const particleCount = 2500;
    const positions = new Float32Array(particleCount * 3);
    const colors    = new Float32Array(particleCount * 3);
    const sizes     = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      // Fibonacci sphere distribution
      const phi   = Math.acos(1 - 2*(i+0.5)/particleCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 1 + (Math.random()-0.5)*0.1;

      positions[i*3]   = r * Math.sin(phi) * Math.cos(theta);
      positions[i*3+1] = r * Math.cos(phi);
      positions[i*3+2] = r * Math.sin(phi) * Math.sin(theta);

      // Mix between accent and dim color
      const t = Math.random();
      const c = t > 0.7 ? color : colorDim;
      colors[i*3]   = c.r;
      colors[i*3+1] = c.g;
      colors[i*3+2] = c.b;
      sizes[i] = Math.random() * 3 + 1;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color',    new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('size',     new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        time:    { value: 0 },
        opacity: { value: 1 },
      },
      vertexShader: `
        attribute float size;
        attribute vec3 color;
        varying vec3 vColor;
        uniform float time;
        void main() {
          vColor = color;
          float pulse = 1.0 + 0.05 * sin(time * 2.0 + position.x * 3.0);
          vec4 mvPosition = modelViewMatrix * vec4(position * pulse, 1.0);
          gl_PointSize = size * (200.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        void main() {
          float d = distance(gl_PointCoord, vec2(0.5));
          if (d > 0.5) discard;
          float alpha = 1.0 - smoothstep(0.2, 0.5, d);
          gl_FragColor = vec4(vColor, alpha);
        }
      `,
      transparent: true,
      vertexColors: true,
      depthWrite: false,
    });

    const particles = new THREE.Points(geo, mat);
    scene.add(particles);

    // ── Inner glow sphere ──
    const innerGeo = new THREE.SphereGeometry(0.82, 32, 32);
    const innerMat = new THREE.MeshBasicMaterial({
      color: color,
      transparent: true,
      opacity: 0.04,
      side: THREE.FrontSide,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    scene.add(innerMesh);

    // ── Outer ring ──
    const ringGeo = new THREE.TorusGeometry(1.15, 0.008, 8, 120);
    const ringMat = new THREE.MeshBasicMaterial({ color, transparent:true, opacity:0.4 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI * 0.25;
    scene.add(ring);

    // ── Orbit ring ──
    const ring2Geo = new THREE.TorusGeometry(1.3, 0.004, 8, 100);
    const ring2Mat = new THREE.MeshBasicMaterial({ color, transparent:true, opacity:0.2 });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = Math.PI * 0.5;
    ring2.rotation.y = Math.PI * 0.3;
    scene.add(ring2);

    // ── Mouse tracking ──
    let mouseX = 0, mouseY = 0;
    const onMouseMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      mouseX = ((e.clientX-rect.left)/size-0.5)*2;
      mouseY = -((e.clientY-rect.top)/size-0.5)*2;
    };
    el.addEventListener('mousemove', onMouseMove);

    // ── Animation loop ──
    let frame: number;
    const clock = new THREE.Clock();

    const animate = () => {
      frame = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      mat.uniforms.time.value = t;

      // Gentle auto-rotation
      particles.rotation.y = t * 0.12 + mouseX * 0.3;
      particles.rotation.x = mouseY * 0.2;
      ring.rotation.z = t * 0.2;
      ring2.rotation.z = -t * 0.15;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('mousemove', onMouseMove);
      renderer.dispose();
      geo.dispose();
      mat.dispose();
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement);
    };
  }, [value, size]);

  return (
    <div ref={mountRef} style={{
      width: size, height: size, cursor: 'crosshair',
      filter: `drop-shadow(0 0 ${size/8}px ${value >= 70 ? '#00ff8755' : '#ff456055'})`,
    }}/>
  );
};
