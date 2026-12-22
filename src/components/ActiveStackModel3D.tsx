'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { isWebGLAvailable } from '@/lib/webgl';
import { loadGlbWithSharedBuffer } from '@/lib/glbLoader';
import {
  createSoftwareRenderScratch,
  loadSoftwareGlbModel,
  renderSoftwareGlbMesh,
} from '@/lib/softwareGlbRenderer';
import type { SoftwareGlbMesh } from '@/lib/softwareGlbRenderer';

interface ActiveStackModel3DProps {
  slug: string;
  name: string;
  glbPath: string;
  settled?: boolean;
  className?: string;
  onModelError?: (failed: boolean) => void;
}

interface RotationState {
  x: number;
  y: number;
  velX: number;
  velY: number;
  isInteracting: boolean;
  lastInteractionEnd: number;
  pointerId: number | null;
  lastClientX: number;
  lastClientY: number;
  lastMoveTime: number;
}

const MAX_ROT_X = (40 * Math.PI) / 180; // ±40°
const AUTO_RESUME_DELAY_MS = 1500;

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function stepRotation(
  rot: RotationState,
  dt: number,
  now: number,
  prefersReducedMotion: boolean
): void {
  if (rot.isInteracting) return;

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

/**
 * Renders the currently focused stack's `.glb` model in a single reusable WebGL
 * context, or via a software 2D canvas `.glb` renderer when WebGL is unavailable,
 * with interactive mouse/touch rotation (free Y 360°, clamped X ±40°, short
 * inertia and ~1.5s auto-rotation resume) and offscreen pause.
 */
export function ActiveStackModel3D({
  slug,
  name,
  glbPath,
  settled = true,
  className = '',
  onModelError,
}: ActiveStackModel3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modelCacheRef = useRef<Map<string, THREE.Group>>(new Map());
  const sceneRef = useRef<THREE.Scene | null>(null);
  const activeGroupRef = useRef<THREE.Group | null>(null);
  const softwareMeshRef = useRef<SoftwareGlbMesh | null>(null);
  const softwareDirtyRef = useRef(true);
  const activeSlugRef = useRef<string>(slug);
  const onModelErrorRef = useRef(onModelError);
  onModelErrorRef.current = onModelError;

  const [useSoftwareRenderer, setUseSoftwareRenderer] = useState(false);
  const [isRotating, setIsRotating] = useState(false);

  const rotRef = useRef<RotationState>({
    x: 0.1,
    y: 0,
    velX: 0,
    velY: 0,
    isInteracting: false,
    lastInteractionEnd: -AUTO_RESUME_DELAY_MS,
    pointerId: null,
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
      setUseSoftwareRenderer(true);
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
      setUseSoftwareRenderer(true);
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
    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(animate);

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const group = activeGroupRef.current;
      const rot = rotRef.current;

      if (group) {
        stepRotation(rot, dt, now, prefersReducedMotion);
        group.rotation.set(rot.x, rot.y, 0);
      }

      renderer.render(scene, camera);
    };

    const io = new IntersectionObserver(
      (entries) => {
        const nextVisible = entries[0]?.isIntersecting ?? true;
        isVisible = nextVisible;
        if (isVisible && rafId === 0) {
          lastTime = performance.now();
          rafId = window.requestAnimationFrame(animate);
        } else if (!isVisible && rafId !== 0) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.05 }
    );
    io.observe(container);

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
    softwareDirtyRef.current = true;

    if (useSoftwareRenderer) {
      let cancelled = false;
      softwareMeshRef.current = null;

      loadSoftwareGlbModel(glbPath)
        .then((mesh) => {
          if (cancelled || activeSlugRef.current !== slug) return;
          softwareMeshRef.current = mesh;
          softwareDirtyRef.current = true;
          onModelErrorRef.current?.(false);
        })
        .catch(() => {
          if (cancelled || activeSlugRef.current !== slug) return;
          softwareMeshRef.current = null;
          onModelErrorRef.current?.(true);
        });

      return () => {
        cancelled = true;
      };
    }

    const scene = sceneRef.current;
    if (!scene) return;

    const attachGroup = (group: THREE.Group) => {
      if (activeSlugRef.current !== slug) return;
      if (activeGroupRef.current) {
        scene.remove(activeGroupRef.current);
      }
      group.rotation.set(rot.x, rot.y, 0);
      scene.add(group);
      activeGroupRef.current = group;
      onModelErrorRef.current?.(false);
    };

    const cached = modelCacheRef.current.get(slug);
    if (cached) {
      attachGroup(cached);
      return;
    }

    let cancelled = false;
    loadGlbWithSharedBuffer(glbPath)
      .then((gltf) => {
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
      })
      .catch(() => {
        if (!cancelled) setUseSoftwareRenderer(true);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, glbPath, useSoftwareRenderer]);

  useEffect(() => {
    if (!useSoftwareRenderer) return;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = prefersReducedMotionRef.current;
    const scratch = createSoftwareRenderScratch();
    let cssW = Math.max(120, Math.round(container.clientWidth));
    let cssH = Math.max(120, Math.round(container.clientHeight));

    const updateSize = () => {
      cssW = Math.max(120, Math.round(container.clientWidth));
      cssH = Math.max(120, Math.round(container.clientHeight));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      softwareDirtyRef.current = true;
    };
    updateSize();

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    let isVisible = true;
    let rafId = 0;
    let lastTime = performance.now();

    const animateSoftware = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(animateSoftware);

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const mesh = softwareMeshRef.current;
      if (!mesh) {
        ctx.clearRect(0, 0, cssW, cssH);
        return;
      }

      const rot = rotRef.current;
      const shouldStep =
        !prefersReducedMotion ||
        rot.isInteracting ||
        rot.velX !== 0 ||
        rot.velY !== 0;

      if (shouldStep) {
        stepRotation(rot, dt, now, prefersReducedMotion);
        softwareDirtyRef.current = true;
      }

      if (softwareDirtyRef.current) {
        softwareDirtyRef.current = false;
        renderSoftwareGlbMesh(ctx, cssW, cssH, mesh, rot.x, rot.y, scratch);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        const nextVisible = entries[0]?.isIntersecting ?? true;
        isVisible = nextVisible;
        if (isVisible && rafId === 0) {
          lastTime = performance.now();
          rafId = window.requestAnimationFrame(animateSoftware);
        } else if (!isVisible && rafId !== 0) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    rafId = window.requestAnimationFrame(animateSoftware);
    return () => {
      window.cancelAnimationFrame(rafId);
      io.disconnect();
      resizeObserver.disconnect();
    };
  }, [useSoftwareRenderer]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!settled || e.pointerType === 'touch') return;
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
    if (e.pointerType === 'touch') return;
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
    softwareDirtyRef.current = true;
  };

  const finishRotation = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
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
      className={`relative flex items-center justify-center select-none touch-pan-y transition-opacity duration-300 ${
        settled ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      } ${isRotating ? 'cursor-grabbing' : 'cursor-grab'} ${className}`}
    >
      <canvas
        ref={canvasRef}
        aria-label={name}
        className="h-full w-full pointer-events-none"
      />
    </div>
  );
}
