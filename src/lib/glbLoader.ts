import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js';

const bufferCache = new Map<string, Promise<ArrayBuffer>>();
const sharedLoader = new GLTFLoader();

/**
 * Fetches a `.glb` file once and shares the in-flight/resolved ArrayBuffer
 * promise across HeroAsciiCanvas, ActiveStackModel3D, and software fallback.
 */
export function fetchGlbBuffer(glbPath: string): Promise<ArrayBuffer> {
  const cached = bufferCache.get(glbPath);
  if (cached) return cached;

  const promise = fetch(glbPath)
    .then((res) => {
      if (!res.ok) {
        throw new Error(`Failed to fetch GLB (${res.status}): ${glbPath}`);
      }
      return res.arrayBuffer();
    })
    .catch((err) => {
      bufferCache.delete(glbPath);
      throw err;
    });

  bufferCache.set(glbPath, promise);
  return promise;
}

/**
 * Parses a `.glb` into a fresh `THREE.Group` using the shared ArrayBuffer cache.
 */
export async function loadGlbWithSharedBuffer(glbPath: string): Promise<GLTF> {
  const buffer = await fetchGlbBuffer(glbPath);
  return new Promise<GLTF>((resolve, reject) => {
    sharedLoader.parse(buffer.slice(0), '', resolve, reject);
  });
}
