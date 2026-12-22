'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { stacks } from '@/data/stacks';
import { isWebGLAvailable } from '@/lib/webgl';
import { loadGlbWithSharedBuffer } from '@/lib/glbLoader';

export type AsciiPalette = 'glb' | 'model' | 'zinc' | 'accent';
export type HeroRenderMode = 'ascii' | 'mesh';

export interface HeroAsciiCanvasProps {
  /** Color palette for ASCII rendering. Default 'glb' (Cor GLB). */
  palette?: AsciiPalette;
  /** Rendering mode: 'ascii' (v1 default) or 'mesh' (preserved for future feature). */
  renderMode?: HeroRenderMode;
  /** Optional external pause control (also respects prefers-reduced-motion). */
  paused?: boolean;
  /** Accessible label for the interactive 3D canvas. */
  ariaLabel: string;
  /** Optional interaction hint shown subtly below/inside stage. */
  interactionHint?: string;
}

const CHAR_RAMP =
  " .'`^\",:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$";
const CELL_W = 7;
const CELL_H = 11;
const MIN_RAMP_IDX = 7;
const CYCLE_INTERVAL_MS = 4500;
const MORPH_DURATION_MS = 520;
const ASCII_FRAME_INTERVAL_MS = 1000 / 30;

export function HeroAsciiCanvas({
  palette = 'glb',
  renderMode = 'ascii',
  paused,
  ariaLabel,
}: HeroAsciiCanvasProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const meshCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const asciiCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const paletteRef = useRef<AsciiPalette>(palette);
  const renderModeRef = useRef<HeroRenderMode>(renderMode);
  const pausedPropRef = useRef<boolean | undefined>(paused);

  const [activeIndex, setActiveIndex] = useState(0);
  const [canvasUnavailable, setCanvasUnavailable] = useState(false);

  const activeIndexRef = useRef(0);

  useEffect(() => {
    paletteRef.current = palette;
  }, [palette]);

  useEffect(() => {
    renderModeRef.current = renderMode;
  }, [renderMode]);

  useEffect(() => {
    pausedPropRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const stage = stageRef.current;
    const meshCanvas = meshCanvasRef.current;
    const asciiCanvas = asciiCanvasRef.current;
    if (!stage || !meshCanvas || !asciiCanvas) return;

    const asciiCtx = asciiCanvas.getContext('2d');
    if (!asciiCtx) {
      setCanvasUnavailable(true);
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let renderer: THREE.WebGLRenderer | null = null;
    if (isWebGLAvailable()) {
      try {
        renderer = new THREE.WebGLRenderer({
          canvas: meshCanvas,
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          preserveDrawingBuffer: false,
        });
      } catch {
        renderer = null;
      }
    }

    const hasWebGL = renderer !== null;
    let scene: THREE.Scene | null = null;
    let camera: THREE.PerspectiveCamera | null = null;
    let pivot: THREE.Group | null = null;
    let rt: THREE.WebGLRenderTarget | null = null;

    if (renderer) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.setClearColor(0x000000, 0);

      scene = new THREE.Scene();
      scene.background = null;

      camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
      camera.position.set(0, 0, 4.5);

      const keyLight = new THREE.DirectionalLight(0xffffff, 2.8);
      keyLight.position.set(2.5, 3.0, 4.0);
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0x93c5fd, 1.0);
      fillLight.position.set(-3.0, -1.5, 2.0);
      scene.add(fillLight);

      const rimLight = new THREE.DirectionalLight(0xffffff, 2.0);
      rimLight.position.set(0.0, 2.5, -3.5);
      scene.add(rimLight);

      scene.add(new THREE.AmbientLight(0xffffff, 0.25));

      pivot = new THREE.Group();
      scene.add(pivot);
    }

    // Offscreen sampling buffers (WebGLRenderTarget or 2D sample canvas)
    let cols = 80;
    let rows = 40;
    let pixelBuffer = new Uint8Array(cols * rows * 4);
    const sampleCanvas = document.createElement('canvas');
    const sampleCtx = !hasWebGL
      ? sampleCanvas.getContext('2d', { willReadFrequently: true })
      : null;

    if (hasWebGL) {
      rt = new THREE.WebGLRenderTarget(cols, rows, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
      });
    }

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));

      if (renderer && camera) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      asciiCanvas.width = Math.floor(w * dpr);
      asciiCanvas.height = Math.floor(h * dpr);
      asciiCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.max(24, Math.floor(w / CELL_W));
      rows = Math.max(14, Math.floor(h / CELL_H));
      if (rt) {
        rt.setSize(cols, rows);
        pixelBuffer = new Uint8Array(cols * rows * 4);
      }
      sampleCanvas.width = cols;
      sampleCanvas.height = rows;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(stage);

    const modelCache = new Map<string, THREE.Group>();
    const imageCache = new Map<string, HTMLImageElement>();
    const failedSlugs = new Set<string>();
    let activeImage2D: HTMLImageElement | null = null;
    let disposed = false;

    const normalizeModel = (raw: THREE.Group): THREE.Group => {
      const wrapper = new THREE.Group();
      const box = new THREE.Box3().setFromObject(raw);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      raw.position.sub(center);
      raw.scale.setScalar(2.65 / maxDim);
      wrapper.add(raw);
      return wrapper;
    };

    const loadStackModel = async (
      slug: string,
      glbPath: string
    ): Promise<THREE.Group | null> => {
      if (!hasWebGL) return null;
      if (modelCache.has(slug)) {
        return modelCache.get(slug)!.clone();
      }
      if (failedSlugs.has(slug)) {
        return null;
      }
      try {
        const gltf = await loadGlbWithSharedBuffer(glbPath);
        if (disposed) return null;
        const normalized = normalizeModel(gltf.scene);
        modelCache.set(slug, normalized);
        return normalized.clone();
      } catch {
        failedSlugs.add(slug);
        return null;
      }
    };

    const loadStackImage2D = (
      slug: string,
      imagePath: string
    ): Promise<HTMLImageElement | null> => {
      if (imageCache.has(slug)) {
        return Promise.resolve(imageCache.get(slug)!);
      }
      if (failedSlugs.has(slug)) {
        return Promise.resolve(null);
      }
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          if (disposed) {
            resolve(null);
            return;
          }
          imageCache.set(slug, img);
          resolve(img);
        };
        img.onerror = () => {
          failedSlugs.add(slug);
          resolve(null);
        };
        img.src = imagePath;
      });
    };

    let hasInitialModel = false;
    let morphStartTime = 0;

    const prefetchNextStack = (currentIdx: number) => {
      if (disposed || stacks.length <= 1) return;
      const nextIdx = (currentIdx + 1) % stacks.length;
      const nextStack = stacks[nextIdx];
      if (!nextStack || failedSlugs.has(nextStack.slug)) return;

      if (hasWebGL) {
        if (!modelCache.has(nextStack.slug)) {
          void loadStackModel(nextStack.slug, nextStack.glbPath);
        }
      } else if (!imageCache.has(nextStack.slug)) {
        void loadStackImage2D(nextStack.slug, nextStack.stackImagePath);
      }
    };

    const showStackByIndex = async (idx: number) => {
      const target = stacks[idx];
      if (!target) return;

      if (hasWebGL && pivot) {
        const loaded = await loadStackModel(target.slug, target.glbPath);
        if (disposed) return;

        if (loaded) {
          pivot.clear();
          pivot.add(loaded);
          if (hasInitialModel && !prefersReducedMotion) {
            morphStartTime = performance.now();
          }
          hasInitialModel = true;
          setActiveIndex(idx);
          activeIndexRef.current = idx;
          prefetchNextStack(idx);
        }
        return;
      }

      const loadedImg = await loadStackImage2D(
        target.slug,
        target.stackImagePath
      );
      if (disposed) return;

      if (loadedImg) {
        activeImage2D = loadedImg;
        if (hasInitialModel && !prefersReducedMotion) {
          morphStartTime = performance.now();
        }
        hasInitialModel = true;
        setActiveIndex(idx);
        activeIndexRef.current = idx;
        prefetchNextStack(idx);
      }
    };

    (async () => {
      await showStackByIndex(0);
      if (hasWebGL && pivot && pivot.children.length === 0) {
        const springIdx = stacks.findIndex((s) => s.slug === 'spring-boot');
        if (springIdx >= 0) {
          await showStackByIndex(springIdx);
        }
      }
    })();

    const advanceStack = () => {
      const total = stacks.length;
      for (let offset = 1; offset <= total; offset++) {
        const candidateIdx = (activeIndexRef.current + offset) % total;
        const candidate = stacks[candidateIdx];
        if (!failedSlugs.has(candidate.slug)) {
          void showStackByIndex(candidateIdx);
          return;
        }
      }
    };

    let lastTime = performance.now();
    let rafId = 0;
    let isInView = true;

    const cycleTimer = window.setInterval(() => {
      const isPaused = pausedPropRef.current ?? prefersReducedMotion;
      if (!isPaused && isInView) {
        advanceStack();
      }
    }, CYCLE_INTERVAL_MS);

    // Pointer tilt + glyph hover wave + click impulse
    let targetTiltX = 0;
    let targetTiltY = 0;
    let currentTiltX = 0;
    let currentTiltY = 0;
    let spinVelocity = 0.65;
    const pointerLocal = { x: 0, y: 0, active: false, strength: 0 };

    const updatePointerFromClient = (clientX: number, clientY: number) => {
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const lx = clientX - rect.left;
      const ly = clientY - rect.top;
      const nx = (lx / rect.width) * 2 - 1;
      const ny = (ly / rect.height) * 2 - 1;
      targetTiltY = nx * 0.45;
      targetTiltX = ny * 0.35;
      pointerLocal.x = lx;
      pointerLocal.y = ly;
      pointerLocal.active = true;
    };

    const handlePointerMove = (e: PointerEvent) => {
      updatePointerFromClient(e.clientX, e.clientY);
    };

    const handlePointerLeave = () => {
      targetTiltX = 0;
      targetTiltY = 0;
      pointerLocal.active = false;
    };

    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch) updatePointerFromClient(touch.clientX, touch.clientY);
    };

    const handleTouchEnd = () => {
      targetTiltX = 0;
      targetTiltY = 0;
      pointerLocal.active = false;
    };

    const handleClick = () => {
      spinVelocity = Math.min(spinVelocity + 2.8, 5.5);
      advanceStack();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        spinVelocity = Math.min(spinVelocity + 2.8, 5.5);
        advanceStack();
      }
    };

    stage.addEventListener('pointermove', handlePointerMove);
    stage.addEventListener('pointerleave', handlePointerLeave);
    stage.addEventListener('touchmove', handleTouchMove, { passive: true });
    stage.addEventListener('touchend', handleTouchEnd, { passive: true });
    stage.addEventListener('click', handleClick);
    stage.addEventListener('keydown', handleKeyDown);

    const renderAsciiFromPixels = (
      pixels: Uint8Array | Uint8ClampedArray,
      flipY: boolean,
      now: number,
      dt: number
    ) => {
      const rect = stage.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;

      if (!prefersReducedMotion) {
        const targetStrength = pointerLocal.active ? 1 : 0;
        pointerLocal.strength +=
          (targetStrength - pointerLocal.strength) * Math.min(1, dt * 10);
      } else {
        pointerLocal.strength = 0;
      }

      asciiCtx.clearRect(0, 0, w, h);

      asciiCtx.font = `700 ${CELL_H - 1}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
      asciiCtx.textBaseline = 'top';

      const offsetX = (w - cols * CELL_W) * 0.5;
      const offsetY = (h - rows * CELL_H) * 0.5;
      const rampMax = CHAR_RAMP.length - 1;
      const activePalette = paletteRef.current;
      const morphT =
        morphStartTime > 0
          ? Math.min(1, (now - morphStartTime) / MORPH_DURATION_MS)
          : 1;
      const tickBucket = Math.floor(now / 45);
      const hoverRadius = Math.max(75, Math.min(w, h) * 0.25);
      const hoverActive = !prefersReducedMotion && pointerLocal.strength > 0.01;

      for (let y = 0; y < rows; y++) {
        const srcY = flipY ? rows - 1 - y : y;
        const py = offsetY + y * CELL_H;
        for (let x = 0; x < cols; x++) {
          const idx = (srcY * cols + x) * 4;
          const a = pixels[idx + 3];
          if (a < 18) continue;

          const r = pixels[idx];
          const g = pixels[idx + 1];
          const b = pixels[idx + 2];

          const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
          if (lum < 0.03) continue;

          const boostedLum = Math.min(1, Math.pow(lum, 0.62) * 1.12);
          const targetCharIdx = Math.min(
            rampMax,
            Math.max(
              MIN_RAMP_IDX,
              Math.round(MIN_RAMP_IDX + boostedLum * (rampMax - MIN_RAMP_IDX))
            )
          );
          let charIdx = targetCharIdx;
          let cellAlpha = 1;

          if (morphT < 1) {
            const wave = (x / cols + y / rows) * 0.5;
            const reveal = Math.max(0, Math.min(1, morphT * 1.45 - wave * 0.45));
            if (reveal < 1) {
              const scrambleIdx = (x * 7 + y * 13 + tickBucket) % CHAR_RAMP.length;
              charIdx = Math.min(
                rampMax,
                Math.floor(targetCharIdx * reveal + scrambleIdx * (1 - reveal))
              );
              cellAlpha = 0.25 + 0.75 * reveal;
            }
          }

          const drawX = offsetX + x * CELL_W;
          const drawY = py;
          let hoverFalloff = 0;

          if (hoverActive) {
            const dx = drawX + CELL_W * 0.5 - pointerLocal.x;
            const dy = drawY + CELL_H * 0.5 - pointerLocal.y;
            const dist = Math.hypot(dx, dy);
            if (dist < hoverRadius) {
              hoverFalloff = (1 - dist / hoverRadius) * pointerLocal.strength;
            }
          }

          const ch = CHAR_RAMP[charIdx];
          if (ch === ' ') continue;

          asciiCtx.globalAlpha =
            hoverFalloff > 0.08
              ? Math.min(1, cellAlpha + hoverFalloff * 0.25)
              : cellAlpha;

          if (activePalette === 'glb' || activePalette === 'model') {
            const boost = 1.18;
            let baseR = Math.min(255, Math.round(r * boost));
            let baseG = Math.min(255, Math.round(g * boost));
            let baseB = Math.min(255, Math.round(b * boost));
            const maxC = Math.max(baseR, baseG, baseB);
            if (maxC > 0 && maxC < 96) {
              const scale = 96 / maxC;
              baseR = Math.min(255, Math.round(baseR * scale));
              baseG = Math.min(255, Math.round(baseG * scale));
              baseB = Math.min(255, Math.round(baseB * scale));
            }

            if (hoverFalloff > 0.02) {
              const targetR = boostedLum > 0.72 ? 255 : boostedLum > 0.4 ? 147 : 96;
              const targetG = boostedLum > 0.72 ? 255 : boostedLum > 0.4 ? 197 : 165;
              const targetB = boostedLum > 0.72 ? 255 : 250;
              const mix = Math.min(0.9, hoverFalloff * 0.9);
              const outR = Math.round(baseR + (targetR - baseR) * mix);
              const outG = Math.round(baseG + (targetG - baseG) * mix);
              const outB = Math.round(baseB + (targetB - baseB) * mix);
              asciiCtx.fillStyle = `rgb(${outR},${outG},${outB})`;
            } else {
              asciiCtx.fillStyle = `rgb(${baseR},${baseG},${baseB})`;
            }
          } else if (activePalette === 'accent') {
            if (hoverFalloff > 0.5 || boostedLum > 0.68) {
              asciiCtx.fillStyle = hoverFalloff > 0.15 ? '#FFFFFF' : '#F4F4F5';
            } else if (hoverFalloff > 0.18 || boostedLum > 0.34) {
              asciiCtx.fillStyle = hoverFalloff > 0.08 ? '#93c5fd' : '#60a5fa';
            } else {
              asciiCtx.fillStyle = hoverFalloff > 0.04 ? '#256ec7' : '#1d5eae';
            }
          } else {
            if (hoverFalloff > 0.45 || boostedLum > 0.68) {
              asciiCtx.fillStyle = hoverFalloff > 0.15 ? '#FFFFFF' : '#F4F4F5';
            } else if (hoverFalloff > 0.15 || boostedLum > 0.34) {
              asciiCtx.fillStyle = hoverFalloff > 0.08 ? '#E4E4E7' : '#D4D4D8';
            } else {
              asciiCtx.fillStyle = hoverFalloff > 0.04 ? '#A1A1AA' : '#71717A';
            }
          }

          asciiCtx.fillText(ch, drawX, drawY);
        }
      }
      asciiCtx.globalAlpha = 1;
    };

    let spinAngle2D = 0;
    let lastAsciiRenderTime = 0;

    const tick = (now: number) => {
      if (disposed || !isInView) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(tick);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const isPaused = pausedPropRef.current ?? prefersReducedMotion;
      if (!isPaused) {
        if (pivot) {
          pivot.rotation.y += spinVelocity * dt;
        }
        spinAngle2D += spinVelocity * dt;
        spinVelocity += (0.65 - spinVelocity) * Math.min(1, dt * 3.0);
      }

      currentTiltX += (targetTiltX - currentTiltX) * Math.min(1, dt * 8.0);
      currentTiltY += (targetTiltY - currentTiltY) * Math.min(1, dt * 8.0);

      if (renderer && scene && camera && pivot && rt) {
        pivot.rotation.x = currentTiltX;
        pivot.rotation.z = -currentTiltY * 0.25;

        if (renderModeRef.current === 'mesh') {
          renderer.setRenderTarget(null);
          renderer.render(scene, camera);
        } else if (now - lastAsciiRenderTime >= ASCII_FRAME_INTERVAL_MS) {
          const asciiDt =
            lastAsciiRenderTime > 0
              ? Math.min((now - lastAsciiRenderTime) / 1000, 0.1)
              : dt;
          lastAsciiRenderTime = now;
          renderer.setRenderTarget(rt);
          renderer.render(scene, camera);
          renderer.readRenderTargetPixels(rt, 0, 0, cols, rows, pixelBuffer);
          renderer.setRenderTarget(null);
          renderAsciiFromPixels(pixelBuffer, true, now, asciiDt);
        }
      } else if (
        sampleCtx &&
        activeImage2D &&
        now - lastAsciiRenderTime >= ASCII_FRAME_INTERVAL_MS
      ) {
        const asciiDt =
          lastAsciiRenderTime > 0
            ? Math.min((now - lastAsciiRenderTime) / 1000, 0.1)
            : dt;
        lastAsciiRenderTime = now;
        sampleCtx.clearRect(0, 0, cols, rows);
        sampleCtx.save();
        sampleCtx.translate(cols * 0.5 + currentTiltY * 2.5, rows * 0.5 + currentTiltX * 2.5);
        sampleCtx.rotate(-currentTiltY * 0.16);
        const scaleX = isPaused ? 1 : 0.8 + 0.2 * Math.cos(spinAngle2D);
        sampleCtx.scale(scaleX, 1);

        const imgAspect =
          activeImage2D.naturalHeight > 0
            ? activeImage2D.naturalWidth / activeImage2D.naturalHeight
            : 1;
        const maxDrawH = rows * 0.94;
        const maxDrawW = cols * 0.94;
        let drawW = maxDrawH * imgAspect * (CELL_H / CELL_W);
        let drawH = maxDrawH;
        if (drawW > maxDrawW) {
          drawW = maxDrawW;
          drawH = drawW / (imgAspect * (CELL_H / CELL_W));
        }

        sampleCtx.drawImage(activeImage2D, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
        sampleCtx.restore();

        const imgData = sampleCtx.getImageData(0, 0, cols, rows).data;
        renderAsciiFromPixels(imgData, false, now, asciiDt);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isInView = entry.isIntersecting;
          if (isInView && !disposed && rafId === 0) {
            lastTime = performance.now();
            rafId = requestAnimationFrame(tick);
          } else if (!isInView && rafId !== 0) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
        }
      },
      { threshold: 0.05 }
    );
    io.observe(stage);

    resize();
    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.clearInterval(cycleTimer);
      ro.disconnect();
      stage.removeEventListener('pointermove', handlePointerMove);
      stage.removeEventListener('pointerleave', handlePointerLeave);
      stage.removeEventListener('touchmove', handleTouchMove);
      stage.removeEventListener('touchend', handleTouchEnd);
      stage.removeEventListener('click', handleClick);
      stage.removeEventListener('keydown', handleKeyDown);
      rt?.dispose();
      renderer?.dispose();
    };
  }, []);

  const currentStack = stacks[activeIndex] ?? stacks[0];

  return (
    <div className="relative flex w-full flex-col">
      <div
        ref={stageRef}
        role="button"
        tabIndex={0}
        aria-label={`${ariaLabel} — ${currentStack.name}`}
        className="relative mx-auto aspect-square w-full max-w-[520px] cursor-pointer select-none touch-none lg:mx-0 lg:ml-auto"
      >
        {!canvasUnavailable ? (
          <>
            <canvas
              ref={meshCanvasRef}
              className={`absolute inset-0 block h-full w-full transition-opacity duration-200 ${
                renderMode === 'mesh' ? 'opacity-100' : 'pointer-events-none opacity-0'
              }`}
            />
            <canvas
              ref={asciiCanvasRef}
              className={`absolute inset-0 block h-full w-full transition-opacity duration-200 ${
                renderMode === 'ascii' ? 'opacity-100' : 'pointer-events-none opacity-0'
              }`}
            />
          </>
        ) : (
          <div className="relative flex h-full w-full items-center justify-center p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-10 rounded-full bg-[#1d5eae]/15 blur-3xl"
            />
            <img
              src={currentStack.stackImagePath}
              alt={currentStack.name}
              className="relative z-10 h-60 w-60 object-contain sm:h-72 sm:w-72"
            />
          </div>
        )}
      </div>
    </div>
  );
}
