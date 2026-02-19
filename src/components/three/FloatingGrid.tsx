import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export const FloatingGrid: React.FC<{ height?: number }> = ({ height = 200 }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.offsetWidth, h = height;

    const scene    = new THREE.Scene();
    const camera   = new THREE.PerspectiveCamera(60, w/h, 0.1, 1000);
    camera.position.set(0, 4, 10);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0,0);
    el.appendChild(renderer.domElement);

    // ── Infinite grid of lines ──
    const gridSize = 30, segments = 30;
    const gridGeo = new THREE.BufferGeometry();
    const verts: number[] = [];
    const c = 0;
    for (let i = 0; i <= segments; i++) {
      const x = (i/segments - 0.5) * gridSize;
      verts.push(x,c,-gridSize/2, x,c,gridSize/2);  // vertical lines
      verts.push(-gridSize/2,c,x, gridSize/2,c,x);  // horizontal lines
    }
    gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    const gridMat = new THREE.LineBasicMaterial({ color:0x00ff87, transparent:true, opacity:0.12 });
    scene.add(new THREE.LineSegments(gridGeo, gridMat));

    // ── Horizon glow ──
    const planeGeo = new THREE.PlaneGeometry(30,20);
    const planeMat = new THREE.ShaderMaterial({
      transparent:true,
      uniforms: { time:{value:0} },
      vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
      fragmentShader:`varying vec2 vUv;uniform float time;void main(){float d=distance(vUv,vec2(0.5,0.0));float alpha=smoothstep(0.6,0.0,d)*0.15;gl_FragColor=vec4(0.0,1.0,0.53,alpha);}`,
    });
    const plane = new THREE.Mesh(planeGeo, planeMat);
    plane.rotation.x = -Math.PI/2;
    plane.position.y = -0.01;
    scene.add(plane);

    let frame: number;
    const clock = new THREE.Clock();
    const animate = () => {
      frame = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      planeMat.uniforms.time.value = t;
      camera.position.z = 10 + Math.sin(t*0.3)*0.5;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame);
      renderer.dispose();
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement);
    };
  }, [height]);

  return <div ref={ref} style={{ width:'100%', height, pointerEvents:'none' }}/>;
};
