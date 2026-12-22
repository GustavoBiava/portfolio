let cachedWebGLSupport: boolean | null = null;

/**
 * Probes WebGL support once on the client and caches the result.
 * Prevents instantiating `THREE.WebGLRenderer` when WebGL is disabled or
 * sandboxed, avoiding internal Three.js `console.error` noise.
 */
export function isWebGLAvailable(): boolean {
  if (cachedWebGLSupport !== null) {
    return cachedWebGLSupport;
  }
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }

  try {
    const canvas = document.createElement('canvas');
    const gl = (canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl')) as
      | WebGLRenderingContext
      | WebGL2RenderingContext
      | null;
    const isLost =
      gl && typeof gl.isContextLost === 'function' ? gl.isContextLost() : false;
    cachedWebGLSupport = Boolean(
      gl && typeof gl.getParameter === 'function' && !isLost
    );
    if (gl && typeof gl.getExtension === 'function') {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch {
    cachedWebGLSupport = false;
  }

  return cachedWebGLSupport;
}
