'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

interface ActiveStackModel3DProps {
  slug: string;
  name: string;
  glbPath: string;
  fallbackImagePath: string;
  settled?: boolean;
  className?: string;
}

/**
 * Renders the currently focused stack's `.glb` model in a single reusable WebGL
 * context, pausing offscreen and falling back to a transparent PNG on error.
 */
export function ActiveStackModel3D({
  slug,
  name,
  glbPath,
  fallbackImagePath,
  settled = true,
  className = '',
}: ActiveStackModel3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modelCacheRef = useRef<Map<string, THREE.Group>>(new Map());
  const sceneRef = useRef<THREE.Scene | null>(null);
  const activeGroupRef = useRef<THREE.Group | null>(null);
  const activeSlugRef = useRef<string>(slug);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0.15, 4.4);
    camera.lookAt(0, 0, 0);

    const ambient = new THREE.AmbientLight(0xffffff, 1.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
    keyLight.position.set(3, 4, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x1d5eae, 1.45);
    rimLight.position.set(-3.5, 1.5, -2.5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xd4d4d8, 0.75);
    fillLight.position.set(0, -3, 2.5);
    scene.add(fillLight);

    const updateSize = () => {
      const w = Math.max(120, Math.round(container.clientWidth));
      const h = Math.max(120, Math.round(container.clientHeight));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    updateSize();

    const resizeObserver = new ResizeObserver(() => {
      updateSize();
      renderer.render(scene, camera);
    });
    resizeObserver.observe(container);

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const group = activeGroupRef.current;
      if (group && !prefersReducedMotion) {
        group.rotation.y += dt * 0.8;
        group.rotation.x = Math.sin(now * 0.0012) * 0.12 + 0.1;
      } else if (group && prefersReducedMotion) {
        group.rotation.set(0.14, 0.45, 0);
      }

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    const cache = modelCacheRef.current;
    return () => {
      window.cancelAnimationFrame(rafId);
      io.disconnect();
      resizeObserver.disconnect();
      scene.clear();
      cache.forEach((group) => {
        group.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry.dispose();
            if (Array.isArray(obj.material)) {
              obj.material.forEach((mat) => mat.dispose());
            } else {
              obj.material.dispose();
            }
          }
        });
      });
      cache.clear();
      activeGroupRef.current = null;
      sceneRef.current = null;
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    activeSlugRef.current = slug;
    const scene = sceneRef.current;
    if (!scene || webglFailed) return;

    const attachGroup = (group: THREE.Group) => {
      if (activeSlugRef.current !== slug) return;
      if (activeGroupRef.current) {
        scene.remove(activeGroupRef.current);
      }
      group.rotation.set(0.1, 0, 0);
      scene.add(group);
      activeGroupRef.current = group;
    };

    const cached = modelCacheRef.current.get(slug);
    if (cached) {
      attachGroup(cached);
      return;
    }

    let cancelled = false;
    const loader = new GLTFLoader();
    loader.load(
      glbPath,
      (gltf) => {
        if (cancelled) return;
        const root = gltf.scene;
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = 1.95 / maxDim;
        root.scale.setScalar(scale);
        root.position.set(
          -center.x * scale,
          -center.y * scale,
          -center.z * scale
        );

        const wrapper = new THREE.Group();
        wrapper.add(root);
        modelCacheRef.current.set(slug, wrapper);
        attachGroup(wrapper);
      },
      undefined,
      () => {
        if (!cancelled) setWebglFailed(true);
      }
    );

    return () => {
      cancelled = true;
    };
  }, [slug, glbPath, webglFailed]);

  return (
    <div
      ref={containerRef}
      className={`relative flex items-center justify-center transition-opacity duration-300 ${
        settled ? 'opacity-100' : 'opacity-0'
      } ${className}`}
    >
      {!webglFailed ? (
        <canvas
          ref={canvasRef}
          aria-label={name}
          className="h-full w-full pointer-events-none"
        />
      ) : (
        <img
          src={fallbackImagePath}
          alt={name}
          draggable={false}
          className="h-full w-full object-contain pointer-events-none"
        />
      )}
    </div>
  );
}
