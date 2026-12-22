'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { isWebGLAvailable } from '@/lib/webgl';

interface ActiveStackModel3DProps {
  slug: string;
  name: string;
  glbPath: string;
  stackImagePath: string;
  settled?: boolean;
  className?: string;
}

const MAX_ROT_X = (40 * Math.PI) / 180; // ±40°
const AUTO_RESUME_DELAY_MS = 1500;

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/**
 * Renders the currently focused stack's `.glb` model in a single reusable WebGL
 * context with interactive mouse/touch rotation (free Y 360°, clamped X ±40°,
 * short inertia and ~1.5s auto-rotation resume), pausing offscreen and falling
 * back to an interactive CSS 3D stage when WebGL is unavailable.
 */
export function ActiveStackModel3D({
  slug,
  name,
  glbPath,
  stackImagePath,
  settled = true,
  className = '',
}: ActiveStackModel3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cssCardRef = useRef<HTMLDivElement | null>(null);
  const cssSheenRef = useRef<HTMLDivElement | null>(null);
  const modelCacheRef = useRef<Map<string, THREE.Group>>(new Map());
  const sceneRef = useRef<THREE.Scene | null>(null);
  const activeGroupRef = useRef<THREE.Group | null>(null);
  const activeSlugRef = useRef<string>(slug);
  const [useCss3dFallback, setUseCss3dFallback] = useState(false);
  const [isRotating, setIsRotating] = useState(false);

  const rotRef = useRef({
    x: 0.1,
    y: 0,
    velX: 0,
    velY: 0,
    isInteracting: false,
    lastInteractionEnd: -AUTO_RESUME_DELAY_MS,
    pointerId: null as number | null,
    lastClientX: 0,
    lastClientY: 0,
    lastMoveTime: 0,
  });
  const prefersReducedMotionRef = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    prefersReducedMotionRef.current = prefersReducedMotion;

    if (!isWebGLAvailable()) {
      setUseCss3dFallback(true);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setUseCss3dFallback(true);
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
      const rot = rotRef.current;

      if (group) {
        if (!rot.isInteracting) {
          rot.y += rot.velY * dt;
          rot.x = clamp(rot.x + rot.velX * dt, -MAX_ROT_X, MAX_ROT_X);

          const friction = Math.exp(-5.5 * dt);
          rot.velY *= friction;
          rot.velX *= friction;
          if (Math.abs(rot.velY) < 0.002) rot.velY = 0;
          if (Math.abs(rot.velX) < 0.002) rot.velX = 0;

          if (!prefersReducedMotion) {
            const idleMs = now - rot.lastInteractionEnd;
            if (idleMs >= AUTO_RESUME_DELAY_MS) {
              const fade = Math.min(1, (idleMs - AUTO_RESUME_DELAY_MS) / 600);
              rot.y += dt * 0.8 * fade;
              const targetBreathX = Math.sin(now * 0.0012) * 0.12 + 0.1;
              rot.x += (targetBreathX - rot.x) * Math.min(1, dt * 1.8) * fade;
            }
          }
        }
        group.rotation.set(rot.x, rot.y, 0);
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
    const rot = rotRef.current;
    rot.x = prefersReducedMotionRef.current ? 0.14 : 0.1;
    rot.y = prefersReducedMotionRef.current ? 0.45 : 0;
    rot.velX = 0;
    rot.velY = 0;
    rot.isInteracting = false;
    rot.lastInteractionEnd = -AUTO_RESUME_DELAY_MS;

    const scene = sceneRef.current;
    if (!scene || useCss3dFallback) return;

    const attachGroup = (group: THREE.Group) => {
      if (activeSlugRef.current !== slug) return;
      if (activeGroupRef.current) {
        scene.remove(activeGroupRef.current);
      }
      group.rotation.set(rot.x, rot.y, 0);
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
        if (!cancelled) setUseCss3dFallback(true);
      }
    );

    return () => {
      cancelled = true;
    };
  }, [slug, glbPath, useCss3dFallback]);

  useEffect(() => {
    if (!useCss3dFallback) return;
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = prefersReducedMotionRef.current;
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

    const animateCss3d = (now: number) => {
      rafId = window.requestAnimationFrame(animateCss3d);
      if (!isVisible) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const rot = rotRef.current;
      if (!rot.isInteracting) {
        rot.y += rot.velY * dt;
        rot.x = clamp(rot.x + rot.velX * dt, -MAX_ROT_X, MAX_ROT_X);

        const friction = Math.exp(-5.5 * dt);
        rot.velY *= friction;
        rot.velX *= friction;
        if (Math.abs(rot.velY) < 0.002) rot.velY = 0;
        if (Math.abs(rot.velX) < 0.002) rot.velX = 0;

        if (!prefersReducedMotion) {
          const idleMs = now - rot.lastInteractionEnd;
          if (idleMs >= AUTO_RESUME_DELAY_MS) {
            const fade = Math.min(1, (idleMs - AUTO_RESUME_DELAY_MS) / 600);
            rot.y += dt * 0.72 * fade;
            const targetBreathX = Math.sin(now * 0.0012) * 0.12 + 0.1;
            rot.x += (targetBreathX - rot.x) * Math.min(1, dt * 1.8) * fade;
          }
        }
      }

      const degY = (rot.y * 180) / Math.PI;
      const degX = (-rot.x * 180) / Math.PI;
      const card = cssCardRef.current;
      if (card) {
        card.style.transform = `rotateX(${degX.toFixed(2)}deg) rotateY(${degY.toFixed(2)}deg)`;
        const shadowX = Math.sin(rot.y) * -14;
        const shadowY = Math.sin(rot.x) * 10 + 14;
        card.style.filter = `drop-shadow(${shadowX.toFixed(1)}px ${shadowY.toFixed(1)}px 22px rgba(29, 94, 174, 0.28))`;
      }

      const sheen = cssSheenRef.current;
      if (sheen) {
        const sx = 50 + Math.sin(rot.y) * 32;
        const sy = 42 - Math.sin(rot.x) * 28;
        sheen.style.background = `radial-gradient(circle at ${sx.toFixed(1)}% ${sy.toFixed(1)}%, rgba(59, 130, 246, 0.24), rgba(29, 94, 174, 0.08) 42%, transparent 70%)`;
      }
    };

    rafId = window.requestAnimationFrame(animateCss3d);
    return () => {
      window.cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, [useCss3dFallback]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!settled) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);

    const rot = rotRef.current;
    rot.pointerId = e.pointerId;
    rot.isInteracting = true;
    rot.velX = 0;
    rot.velY = 0;
    rot.lastClientX = e.clientX;
    rot.lastClientY = e.clientY;
    rot.lastMoveTime = performance.now();
    setIsRotating(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rot = rotRef.current;
    if (!rot.isInteracting || rot.pointerId !== e.pointerId) return;
    e.stopPropagation();

    const now = performance.now();
    const dt = Math.max(0.006, (now - rot.lastMoveTime) / 1000);
    const dx = e.clientX - rot.lastClientX;
    const dy = e.clientY - rot.lastClientY;

    const deltaY = dx * 0.011;
    const deltaX = dy * 0.009;

    rot.y += deltaY;
    rot.x = clamp(rot.x + deltaX, -MAX_ROT_X, MAX_ROT_X);

    if (!prefersReducedMotionRef.current) {
      const instVelY = clamp(deltaY / dt, -14, 14);
      const instVelX = clamp(deltaX / dt, -10, 10);
      rot.velY = rot.velY * 0.45 + instVelY * 0.55;
      rot.velX = rot.velX * 0.45 + instVelX * 0.55;
    }

    rot.lastClientX = e.clientX;
    rot.lastClientY = e.clientY;
    rot.lastMoveTime = now;
  };

  const finishRotation = (e: React.PointerEvent<HTMLDivElement>) => {
    const rot = rotRef.current;
    if (!rot.isInteracting || rot.pointerId !== e.pointerId) return;
    e.stopPropagation();

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    rot.pointerId = null;
    rot.isInteracting = false;
    rot.lastInteractionEnd = performance.now();
    setIsRotating(false);
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishRotation}
      onPointerCancel={finishRotation}
      style={useCss3dFallback ? { perspective: '900px' } : undefined}
      className={`relative flex items-center justify-center select-none touch-none transition-opacity duration-300 ${
        settled ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      } ${isRotating ? 'cursor-grabbing' : 'cursor-grab'} ${className}`}
    >
      {!useCss3dFallback ? (
        <canvas
          ref={canvasRef}
          aria-label={name}
          className="h-full w-full pointer-events-none"
        />
      ) : (
        <div
          ref={cssCardRef}
          role="img"
          aria-label={name}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative flex h-full w-full items-center justify-center pointer-events-none will-change-transform"
        >
          <img
            src={stackImagePath}
            alt=""
            aria-hidden="true"
            draggable={false}
            style={{ transform: 'translateZ(-10px) scale(0.97)' }}
            className="absolute inset-0 h-full w-full object-contain opacity-25 brightness-50"
          />
          <img
            src={stackImagePath}
            alt={name}
            draggable={false}
            style={{ transform: 'translateZ(0px)' }}
            className="relative h-full w-full object-contain"
          />
          <div
            ref={cssSheenRef}
            aria-hidden="true"
            style={{ transform: 'translateZ(8px)' }}
            className="pointer-events-none absolute inset-4 rounded-full mix-blend-screen"
          />
        </div>
      )}
    </div>
  );
}
