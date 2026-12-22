import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export interface SoftwareGlbMesh {
  triCount: number;
  positions: Float32Array; // triCount * 9 (x0,y0,z0,x1,y1,z1,x2,y2,z2)
  normals: Float32Array; // triCount * 9 (nx0,ny0,nz0,nx1,ny1,nz1,nx2,ny2,nz2)
  colors: Float32Array; // triCount * 9 (linear r,g,b per vertex)
  roughness: Float32Array; // triCount
  metalness: Float32Array; // triCount
  opacity: Float32Array; // triCount
  doubleSided: Uint8Array; // triCount (0 or 1)
}

const modelCache = new Map<string, Promise<SoftwareGlbMesh>>();

// 4096-entry LUT for fast linear -> sRGB byte conversion per pixel
const SRGB_LUT_SIZE = 4096;
const SRGB_LUT = new Uint8Array(SRGB_LUT_SIZE);
for (let i = 0; i < SRGB_LUT_SIZE; i++) {
  const c = i / (SRGB_LUT_SIZE - 1);
  const srgb =
    c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
  SRGB_LUT[i] = Math.round(Math.max(0, Math.min(1, srgb)) * 255);
}

function linearToSrgbByte(c: number): number {
  if (c <= 0) return 0;
  if (c >= 1) return 255;
  return SRGB_LUT[(c * (SRGB_LUT_SIZE - 1) + 0.5) | 0];
}

interface MaterialParams {
  r: number;
  g: number;
  b: number;
  roughness: number;
  metalness: number;
  opacity: number;
  doubleSided: boolean;
}

function getMaterialParams(
  material: THREE.Material | THREE.Material[],
  materialIndex: number
): MaterialParams {
  const mat = Array.isArray(material)
    ? material[materialIndex] ?? material[0]
    : material;

  let r = 0.85;
  let g = 0.85;
  let b = 0.88;
  let roughness = 0.5;
  let metalness = 0.15;
  let opacity = 1;
  let doubleSided = false;

  if (mat) {
    if ('color' in mat && mat.color instanceof THREE.Color) {
      r = mat.color.r;
      g = mat.color.g;
      b = mat.color.b;
    }
    if ('roughness' in mat && typeof mat.roughness === 'number') {
      roughness = Math.max(0.05, Math.min(1, mat.roughness));
    }
    if ('metalness' in mat && typeof mat.metalness === 'number') {
      metalness = Math.max(0, Math.min(1, mat.metalness));
    }
    if (mat.transparent && typeof mat.opacity === 'number') {
      opacity = Math.max(0, Math.min(1, mat.opacity));
    }
    doubleSided = mat.side === THREE.DoubleSide;
  }

  return { r, g, b, roughness, metalness, opacity, doubleSided };
}

function extractSoftwareMesh(root: THREE.Object3D): SoftwareGlbMesh {
  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const scale = 1.95 / maxDim;
  root.scale.setScalar(scale);
  root.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
  root.updateMatrixWorld(true);

  const posList: number[] = [];
  const normList: number[] = [];
  const colList: number[] = [];
  const roughList: number[] = [];
  const metalList: number[] = [];
  const opacityList: number[] = [];
  const doubleList: number[] = [];

  const v0 = new THREE.Vector3();
  const v1 = new THREE.Vector3();
  const v2 = new THREE.Vector3();
  const n0 = new THREE.Vector3();
  const n1 = new THREE.Vector3();
  const n2 = new THREE.Vector3();
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const faceNormal = new THREE.Vector3();
  const normalMatrix = new THREE.Matrix3();

  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    const geom = obj.geometry;
    const posAttr = geom.getAttribute('position');
    if (!posAttr) return;

    const normAttr = geom.getAttribute('normal');
    const colorAttr = geom.getAttribute('color');
    const indexAttr = geom.getIndex();
    normalMatrix.getNormalMatrix(obj.matrixWorld);

    const groups =
      geom.groups.length > 0
        ? geom.groups
        : [
            {
              start: 0,
              count: indexAttr ? indexAttr.count : posAttr.count,
              materialIndex: 0,
            },
          ];

    for (const group of groups) {
      const matParams = getMaterialParams(
        obj.material,
        group.materialIndex ?? 0
      );
      if (matParams.opacity <= 0.02) continue;

      const end = group.start + group.count;

      for (let i = group.start; i + 2 < end; i += 3) {
        const i0 = indexAttr ? indexAttr.getX(i) : i;
        const i1 = indexAttr ? indexAttr.getX(i + 1) : i + 1;
        const i2 = indexAttr ? indexAttr.getX(i + 2) : i + 2;

        v0.fromBufferAttribute(posAttr, i0).applyMatrix4(obj.matrixWorld);
        v1.fromBufferAttribute(posAttr, i1).applyMatrix4(obj.matrixWorld);
        v2.fromBufferAttribute(posAttr, i2).applyMatrix4(obj.matrixWorld);

        e1.subVectors(v1, v0);
        e2.subVectors(v2, v0);
        faceNormal.crossVectors(e1, e2);
        if (faceNormal.lengthSq() < 1e-12) continue;
        faceNormal.normalize();

        if (normAttr) {
          n0.fromBufferAttribute(normAttr, i0)
            .applyMatrix3(normalMatrix)
            .normalize();
          n1.fromBufferAttribute(normAttr, i1)
            .applyMatrix3(normalMatrix)
            .normalize();
          n2.fromBufferAttribute(normAttr, i2)
            .applyMatrix3(normalMatrix)
            .normalize();
          if (n0.lengthSq() < 1e-8) n0.copy(faceNormal);
          if (n1.lengthSq() < 1e-8) n1.copy(faceNormal);
          if (n2.lengthSq() < 1e-8) n2.copy(faceNormal);
        } else {
          n0.copy(faceNormal);
          n1.copy(faceNormal);
          n2.copy(faceNormal);
        }

        posList.push(v0.x, v0.y, v0.z, v1.x, v1.y, v1.z, v2.x, v2.y, v2.z);
        normList.push(n0.x, n0.y, n0.z, n1.x, n1.y, n1.z, n2.x, n2.y, n2.z);

        if (colorAttr) {
          colList.push(
            matParams.r * colorAttr.getX(i0),
            matParams.g * colorAttr.getY(i0),
            matParams.b * colorAttr.getZ(i0),
            matParams.r * colorAttr.getX(i1),
            matParams.g * colorAttr.getY(i1),
            matParams.b * colorAttr.getZ(i1),
            matParams.r * colorAttr.getX(i2),
            matParams.g * colorAttr.getY(i2),
            matParams.b * colorAttr.getZ(i2)
          );
        } else {
          colList.push(
            matParams.r,
            matParams.g,
            matParams.b,
            matParams.r,
            matParams.g,
            matParams.b,
            matParams.r,
            matParams.g,
            matParams.b
          );
        }

        roughList.push(matParams.roughness);
        metalList.push(matParams.metalness);
        opacityList.push(matParams.opacity);
        doubleList.push(matParams.doubleSided ? 1 : 0);
      }
    }
  });

  return {
    triCount: roughList.length,
    positions: new Float32Array(posList),
    normals: new Float32Array(normList),
    colors: new Float32Array(colList),
    roughness: new Float32Array(roughList),
    metalness: new Float32Array(metalList),
    opacity: new Float32Array(opacityList),
    doubleSided: new Uint8Array(doubleList),
  };
}

/**
 * Loads and caches a `.glb` model as vertex/normal/material arrays for software
 * 2D canvas rendering when WebGL is unavailable. Never touches `THREE.WebGLRenderer`.
 */
export function loadSoftwareGlbModel(glbPath: string): Promise<SoftwareGlbMesh> {
  const existing = modelCache.get(glbPath);
  if (existing) return existing;

  const promise = new Promise<SoftwareGlbMesh>((resolve, reject) => {
    const loader = new GLTFLoader();
    loader.load(
      glbPath,
      (gltf) => {
        try {
          resolve(extractSoftwareMesh(gltf.scene));
        } catch (err) {
          reject(err);
        }
      },
      undefined,
      (err) => {
        modelCache.delete(glbPath);
        reject(err);
      }
    );
  });

  modelCache.set(glbPath, promise);
  return promise;
}

// Normalized light directions matching ActiveStackModel3D WebGL scene
const KEY_LEN = Math.hypot(3, 4, 5);
const KEY_X = 3 / KEY_LEN;
const KEY_Y = 4 / KEY_LEN;
const KEY_Z = 5 / KEY_LEN;

const RIM_LEN = Math.hypot(-3.5, 1.5, -2.5);
const RIM_X = -3.5 / RIM_LEN;
const RIM_Y = 1.5 / RIM_LEN;
const RIM_Z = -2.5 / RIM_LEN;

const FILL_LEN = Math.hypot(0, -3, 2.5);
const FILL_X = 0;
const FILL_Y = -3 / FILL_LEN;
const FILL_Z = 2.5 / FILL_LEN;

// Half-vector for key light + view (0, 0, 1)
const H_LEN = Math.hypot(KEY_X, KEY_Y, KEY_Z + 1);
const H_X = KEY_X / H_LEN;
const H_Y = KEY_Y / H_LEN;
const H_Z = (KEY_Z + 1) / H_LEN;

const CAM_Y = 0.15;
const CAM_Z = 4.4;
const TAN_HALF_FOV = Math.tan(((34 * Math.PI) / 180) * 0.5);
const MAX_RASTER_DIM = 420;

export interface SoftwareRenderScratch {
  offscreen: HTMLCanvasElement | null;
  offscreenCtx: CanvasRenderingContext2D | null;
  imageData: ImageData | null;
  pixelU32: Uint32Array | null;
  zBuffer: Float32Array;
  rasterW: number;
  rasterH: number;
}

export function createSoftwareRenderScratch(): SoftwareRenderScratch {
  return {
    offscreen: null,
    offscreenCtx: null,
    imageData: null,
    pixelU32: null,
    zBuffer: new Float32Array(0),
    rasterW: 0,
    rasterH: 0,
  };
}

function ensureRasterBuffers(
  scratch: SoftwareRenderScratch,
  rw: number,
  rh: number
): void {
  if (
    scratch.offscreen &&
    scratch.offscreenCtx &&
    scratch.imageData &&
    scratch.rasterW === rw &&
    scratch.rasterH === rh
  ) {
    return;
  }

  const offscreen = scratch.offscreen ?? document.createElement('canvas');
  offscreen.width = rw;
  offscreen.height = rh;
  const offscreenCtx = offscreen.getContext('2d');
  if (!offscreenCtx) return;

  const imageData = offscreenCtx.createImageData(rw, rh);
  scratch.offscreen = offscreen;
  scratch.offscreenCtx = offscreenCtx;
  scratch.imageData = imageData;
  scratch.pixelU32 = new Uint32Array(imageData.data.buffer);
  scratch.zBuffer = new Float32Array(rw * rh);
  scratch.rasterW = rw;
  scratch.rasterH = rh;
}

/**
 * Renders a normalized `SoftwareGlbMesh` onto a 2D canvas using a per-pixel
 * z-buffer, perspective-correct smooth vertex normals, `DoubleSide` support,
 * and Blinn-Phong multi-light shading matching the WebGL scene.
 */
export function renderSoftwareGlbMesh(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  mesh: SoftwareGlbMesh,
  rotX: number,
  rotY: number,
  scratch: SoftwareRenderScratch
): void {
  ctx.clearRect(0, 0, width, height);
  const {
    triCount,
    positions,
    normals,
    colors,
    roughness,
    metalness,
    opacity,
    doubleSided,
  } = mesh;
  if (triCount === 0 || width <= 0 || height <= 0) return;

  const maxSide = Math.max(width, height);
  const rasterScale = Math.min(1.25, MAX_RASTER_DIM / maxSide);
  const rw = Math.max(64, Math.round(width * rasterScale));
  const rh = Math.max(64, Math.round(height * rasterScale));

  ensureRasterBuffers(scratch, rw, rh);
  const { offscreen, offscreenCtx, imageData, pixelU32, zBuffer } = scratch;
  if (!offscreen || !offscreenCtx || !imageData || !pixelU32) return;

  pixelU32.fill(0);
  zBuffer.fill(0);

  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);

  const halfW = rw * 0.5;
  const halfH = rh * 0.5;
  const focalLen = halfH / TAN_HALF_FOV;
  const maxXBound = rw - 1;
  const maxYBound = rh - 1;

  for (let t = 0; t < triCount; t++) {
    const base9 = t * 9;
    const isDouble = doubleSided[t] === 1;

    // Rotate positions: Euler(rotX, rotY, 0, 'XYZ') -> Rx * Ry * v
    const x0 = positions[base9];
    const y0 = positions[base9 + 1];
    const z0 = positions[base9 + 2];
    const rx0 = x0 * cosY + z0 * sinY;
    const rz0a = -x0 * sinY + z0 * cosY;
    const ry0 = y0 * cosX - rz0a * sinX;
    const rz0 = y0 * sinX + rz0a * cosX;

    const x1 = positions[base9 + 3];
    const y1 = positions[base9 + 4];
    const z1 = positions[base9 + 5];
    const rx1 = x1 * cosY + z1 * sinY;
    const rz1a = -x1 * sinY + z1 * cosY;
    const ry1 = y1 * cosX - rz1a * sinX;
    const rz1 = y1 * sinX + rz1a * cosX;

    const x2 = positions[base9 + 6];
    const y2 = positions[base9 + 7];
    const z2 = positions[base9 + 8];
    const rx2 = x2 * cosY + z2 * sinY;
    const rz2a = -x2 * sinY + z2 * cosY;
    const ry2 = y2 * cosX - rz2a * sinX;
    const rz2 = y2 * sinX + rz2a * cosX;

    const dz0 = CAM_Z - rz0;
    const dz1 = CAM_Z - rz1;
    const dz2 = CAM_Z - rz2;
    if (dz0 <= 0.1 || dz1 <= 0.1 || dz2 <= 0.1) continue;

    const invZ0 = 1 / dz0;
    const invZ1 = 1 / dz1;
    const invZ2 = 1 / dz2;

    const sx0 = halfW + rx0 * invZ0 * focalLen;
    const sy0 = halfH - (ry0 - CAM_Y) * invZ0 * focalLen;
    const sx1 = halfW + rx1 * invZ1 * focalLen;
    const sy1 = halfH - (ry1 - CAM_Y) * invZ1 * focalLen;
    const sx2 = halfW + rx2 * invZ2 * focalLen;
    const sy2 = halfH - (ry2 - CAM_Y) * invZ2 * focalLen;

    // In screen space (+Y down), CCW front-facing triangles have negative area
    const area = (sx1 - sx0) * (sy2 - sy0) - (sy1 - sy0) * (sx2 - sx0);
    if (Math.abs(area) < 1e-4) continue;
    if (!isDouble && area > 0) continue;

    const minX = Math.max(0, Math.floor(Math.min(sx0, sx1, sx2)));
    const maxX = Math.min(maxXBound, Math.ceil(Math.max(sx0, sx1, sx2)));
    const minY = Math.max(0, Math.floor(Math.min(sy0, sy1, sy2)));
    const maxY = Math.min(maxYBound, Math.ceil(Math.max(sy0, sy1, sy2)));
    if (minX > maxX || minY > maxY) continue;

    // Rotate vertex normals
    const nx0a = normals[base9];
    const ny0a = normals[base9 + 1];
    const nz0a = normals[base9 + 2];
    const rnx0 = nx0a * cosY + nz0a * sinY;
    const rnz0t = -nx0a * sinY + nz0a * cosY;
    const rny0 = ny0a * cosX - rnz0t * sinX;
    const rnz0 = ny0a * sinX + rnz0t * cosX;

    const nx1a = normals[base9 + 3];
    const ny1a = normals[base9 + 4];
    const nz1a = normals[base9 + 5];
    const rnx1 = nx1a * cosY + nz1a * sinY;
    const rnz1t = -nx1a * sinY + nz1a * cosY;
    const rny1 = ny1a * cosX - rnz1t * sinX;
    const rnz1 = ny1a * sinX + rnz1t * cosX;

    const nx2a = normals[base9 + 6];
    const ny2a = normals[base9 + 7];
    const nz2a = normals[base9 + 8];
    const rnx2 = nx2a * cosY + nz2a * sinY;
    const rnz2t = -nx2a * sinY + nz2a * cosY;
    const rny2 = ny2a * cosX - rnz2t * sinX;
    const rnz2 = ny2a * sinX + rnz2t * cosX;

    // Pre-divide vertex attributes by z for perspective-correct interpolation
    const pnx0 = rnx0 * invZ0;
    const pny0 = rny0 * invZ0;
    const pnz0 = rnz0 * invZ0;
    const pnx1 = rnx1 * invZ1;
    const pny1 = rny1 * invZ1;
    const pnz1 = rnz1 * invZ1;
    const pnx2 = rnx2 * invZ2;
    const pny2 = rny2 * invZ2;
    const pnz2 = rnz2 * invZ2;

    const pcr0 = colors[base9] * invZ0;
    const pcg0 = colors[base9 + 1] * invZ0;
    const pcb0 = colors[base9 + 2] * invZ0;
    const pcr1 = colors[base9 + 3] * invZ1;
    const pcg1 = colors[base9 + 4] * invZ1;
    const pcb1 = colors[base9 + 5] * invZ1;
    const pcr2 = colors[base9 + 6] * invZ2;
    const pcg2 = colors[base9 + 7] * invZ2;
    const pcb2 = colors[base9 + 8] * invZ2;

    const rough = roughness[t];
    const metal = metalness[t];
    const alphaByte = Math.round(opacity[t] * 255);
    const shininess = Math.max(4, Math.pow(2, (1 - rough) * 6.8) * 1.6);
    const specGain = (0.1 + metal * 0.42) * (1 - rough * 0.65);
    const diffuseScale = 1 - metal * 0.3;

    const invArea = 1 / area;
    const startPx = minX + 0.5;
    const startPy = minY + 0.5;

    const w0Dx = -(sy2 - sy1) * invArea;
    const w0Dy = (sx2 - sx1) * invArea;
    const w1Dx = -(sy0 - sy2) * invArea;
    const w1Dy = (sx0 - sx2) * invArea;
    const w2Dx = -(sy1 - sy0) * invArea;
    const w2Dy = (sx1 - sx0) * invArea;

    let w0Row =
      ((sx2 - sx1) * (startPy - sy1) - (sy2 - sy1) * (startPx - sx1)) * invArea;
    let w1Row =
      ((sx0 - sx2) * (startPy - sy2) - (sy0 - sy2) * (startPx - sx2)) * invArea;
    let w2Row =
      ((sx1 - sx0) * (startPy - sy0) - (sy1 - sy0) * (startPx - sx0)) * invArea;

    const isBackFacing = area > 0;

    for (let y = minY; y <= maxY; y++) {
      let w0 = w0Row;
      let w1 = w1Row;
      let w2 = w2Row;
      let idx = y * rw + minX;

      for (let x = minX; x <= maxX; x++, idx++) {
        if (w0 >= -1e-4 && w1 >= -1e-4 && w2 >= -1e-4) {
          const invZ = w0 * invZ0 + w1 * invZ1 + w2 * invZ2;
          if (invZ > zBuffer[idx]) {
            zBuffer[idx] = invZ;
            const z = 1 / invZ;

            let nx = (w0 * pnx0 + w1 * pnx1 + w2 * pnx2) * z;
            let ny = (w0 * pny0 + w1 * pny1 + w2 * pny2) * z;
            let nz = (w0 * pnz0 + w1 * pnz1 + w2 * pnz2) * z;

            const nLen = Math.hypot(nx, ny, nz) || 1;
            nx /= nLen;
            ny /= nLen;
            nz /= nLen;

            // Flip normal for back-facing DoubleSide surfaces (matching Three.js)
            if (isDouble && (isBackFacing || nz < 0)) {
              nx = -nx;
              ny = -ny;
              nz = -nz;
            }

            const baseR = (w0 * pcr0 + w1 * pcr1 + w2 * pcr2) * z;
            const baseG = (w0 * pcg0 + w1 * pcg1 + w2 * pcg2) * z;
            const baseB = (w0 * pcb0 + w1 * pcb1 + w2 * pcb2) * z;

            const keyDiff = Math.max(0, nx * KEY_X + ny * KEY_Y + nz * KEY_Z);
            const rimDiff = Math.max(0, nx * RIM_X + ny * RIM_Y + nz * RIM_Z);
            const fillDiff = Math.max(
              0,
              nx * FILL_X + ny * FILL_Y + nz * FILL_Z
            );
            const specDot = Math.max(0, nx * H_X + ny * H_Y + nz * H_Z);
            const spec =
              specDot > 0 ? Math.pow(specDot, shininess) * specGain : 0;

            const diffuseGain =
              (0.42 + keyDiff * 0.68 + fillDiff * 0.2) * diffuseScale;
            const lr =
              baseR * diffuseGain +
              rimDiff * 0.016 +
              spec * (1 - metal + metal * baseR);
            const lg =
              baseG * diffuseGain +
              rimDiff * 0.085 +
              spec * (1 - metal + metal * baseG);
            const lb =
              baseB * diffuseGain +
              rimDiff * 0.32 +
              spec * (1 - metal + metal * baseB);

            const rb = linearToSrgbByte(lr);
            const gb = linearToSrgbByte(lg);
            const bb = linearToSrgbByte(lb);

            // ImageData is little-endian RGBA -> 0xAABBGGRR
            pixelU32[idx] =
              (alphaByte << 24) | (bb << 16) | (gb << 8) | rb;
          }
        }

        w0 += w0Dx;
        w1 += w1Dx;
        w2 += w2Dx;
      }

      w0Row += w0Dy;
      w1Row += w1Dy;
      w2Row += w2Dy;
    }
  }

  offscreenCtx.putImageData(imageData, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(offscreen, 0, 0, width, height);
}
