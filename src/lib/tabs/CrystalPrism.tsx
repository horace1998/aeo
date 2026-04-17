import { useEffect, useRef } from "react";
import * as THREE from "three";
import confetti from "canvas-confetti";

export default function CrystalPrism({ onShatter }: { onShatter: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const lastY = useRef<number | null>(null);
  const shakeIntensity = useRef(0);

  useEffect(() => {
    if (!containerRef.current) return;
    const w = containerRef.current.clientWidth || 300;
    const h = containerRef.current.clientHeight || 300;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 100);
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(window.devicePixelRatio);
    containerRef.current.appendChild(renderer.domElement);

    // Prism Geometry (Diamond shape using Octahedron)
    const geo = new THREE.OctahedronGeometry(1.5, 0);
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.1,
      roughness: 0.05,
      transmission: 0.9, // Glass-like
      thickness: 0.5,
      ior: 1.5,
      envMapIntensity: 1,
      clearcoat: 1,
      wireframe: false,
      transparent: true,
      opacity: 0.8
    });
    const prism = new THREE.Mesh(geo, mat);
    scene.add(prism);

    // Inner glowing core
    const coreGeo = new THREE.IcosahedronGeometry(0.8, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xb388ff,
      emissive: 0xb388ff,
      emissiveIntensity: 2,
      wireframe: true
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    scene.add(core);

    const light = new THREE.PointLight(0xffffff, 2, 10);
    light.position.set(2, 2, 2);
    scene.add(light);
    
    const purpleLight = new THREE.PointLight(0xb388ff, 3, 10);
    purpleLight.position.set(-2, -2, 2);
    scene.add(purpleLight);

    scene.add(new THREE.AmbientLight(0xffffff, 0.5));

    let frameId: number;

    const animate = () => {
      prism.rotation.x += 0.005;
      prism.rotation.y += 0.01;
      core.rotation.x -= 0.01;
      core.rotation.y -= 0.005;
      
      const currentScale = prism.scale.x;
      if (currentScale > 1) {
        prism.scale.setScalar(currentScale - 0.01);
        core.scale.setScalar(currentScale - 0.01);
      }

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };
    animate();

    const handleInteraction = (e: MouseEvent | TouchEvent) => {
      const currentY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      
      if (lastY.current !== null) {
        const delta = Math.abs(currentY - lastY.current);
        // Only count significant vertical movements
        if (delta > 5) {
          shakeIntensity.current += delta;
          
          // Apply shake effect to prism
          prism.position.y = (Math.random() - 0.5) * (delta / 50);
          prism.scale.setScalar(1 + (shakeIntensity.current / 2000));
          core.scale.setScalar(1 + (shakeIntensity.current / 1500));
          
          mat.emissiveIntensity = 0.5 + (delta / 20);
        }
      }
      
      lastY.current = currentY;

      if (shakeIntensity.current >= 2000) {
        confetti({
          particleCount: 200,
          spread: 120,
          origin: { y: 0.5 },
          colors: ['#FFFFFF', '#B388FF', '#4D94FF', '#FF4DCC']
        });
        onShatter();
        shakeIntensity.current = 0;
        lastY.current = null;
      }
    };

    const handleReset = () => {
      lastY.current = null;
    };

    const canvas = renderer.domElement;
    canvas.style.cursor = 'ns-resize'; // North-South resize cursor to hint vertical motion
    canvas.addEventListener('mousemove', handleInteraction);
    canvas.addEventListener('touchmove', handleInteraction);
    canvas.addEventListener('mouseleave', handleReset);
    canvas.addEventListener('touchend', handleReset);

    const handleResize = () => {
      if (!containerRef.current) return;
      const nw = containerRef.current.clientWidth;
      const nh = containerRef.current.clientHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('mousemove', handleInteraction);
      canvas.removeEventListener('touchmove', handleInteraction);
      cancelAnimationFrame(frameId);
      containerRef.current?.removeChild(canvas);
      geo.dispose();
      mat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      renderer.dispose();
    };
  }, [onShatter]);

  return <div ref={containerRef} className="w-full h-[400px] flex items-center justify-center" />;
}
