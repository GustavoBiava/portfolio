import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export interface SoftwareGlbMesh {
  triCount: number;
  positions: Float32Array; // triCount * 9 (x0,y0,z0,x1,y1,z1,x2,y2,z2)
  normals: Float32Array; // triCount * 3 (nx,ny,nz)
  colors: Float32Array; // triCount * 3 (linear r,g,b)
  metalness: Float32Array; // triCount
}

const modelCache = new Map<string, Promise<SoftwareGlbMesh>>();

function linearToSrgbByte(c: number): number {
  const clamped = Math.max(0, Math.min(1, c));
  const srgb =
    clamped <= 0.0031308
      ? 12.92 * clamped
      : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
  return Math.round(Math.max(0, Math.min(1, srgb)) * 255);
}

function getMaterialParams(
  material: THREE.Material | THREE.Material[],
  materialIndex: number
): { r: number; g: number; b: number; metalness: number } {
  const mat = Array.isArray(material)
    ? material[materialIndex] ?? material[0]
    : material;

  let r = 0.85;
  let g = 0.85;
  let b = 0.88;
  let metalness = 0.15;

  if (mat && 'color' in mat && mat.color instanceof THREE.Color) {
    r = mat.color.r;
    g = mat.color.g;
    b = mat.color.b;
  }
  if (mat && 'metalness' in mat && typeof mat.metalness === 'number') {
    metalness = mat.metalness;
  }

  return { r, g, b, metalness };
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
  const metalList: number[] = [];

  const v0 = new THREE.Vector3();
  const v1 = new THREE.Vector3();
  const v2 = new THREE.Vector3();
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const faceNormal = new THREE.Vector3();

  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    const geom = obj.geometry;
    const posAttr = geom.getAttribute('position');
    if (!posAttr) return;

    const colorAttr = geom.getAttribute('color');
    const indexAttr = geom.getIndex();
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

        let cr = matParams.r;
        let cg = matParams.g;
        let cb = matParams.b;
        if (colorAttr) {
          const vr =
            (colorAttr.getX(i0) + colorAttr.getX(i1) + colorAttr.getX(i2)) / 3;
          const vg =
            (colorAttr.getY(i0) + colorAttr.getY(i1) + colorAttr.getY(i2)) / 3;
          const vb =
            (colorAttr.getZ(i0) + colorAttr.getZ(i1) + colorAttr.getZ(i2)) / 3;
          cr *= vr;
          cg *= vg;
          cb *= vb;
        }

        posList.push(v0.x, v0.y, v0.z, v1.x, v1.y, v1.z, v2.x, v2.y, v2.z);
        normList.push(faceNormal.x, faceNormal.y, faceNormal.z);
        colList.push(cr, cg, cb);
        metalList.push(matParams.metalness);
      }
    }
  });

  return {
    triCount: normList.length / 3,
    positions: new Float32Array(posList),
    normals: new Float32Array(normList),
    colors: new Float32Array(colList),
    metalness: new Float32Array(metalList),
  };
}

/**
 * Loads and caches a `.glb` model as flat triangle arrays for software 2D canvas
 * rendering when WebGL is unavailable. Never touches `THREE.WebGLRenderer`.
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

export interface SoftwareRenderScratch {
  sx: Float32Array;
  sy: Float32Array;
  depths: Float32Array;
  r: Uint8Array;
  g: Uint8Array;
  b: Uint8Array;
  order: number[];
}

export function createSoftwareRenderScratch(
  capacity = 0
): SoftwareRenderScratch {
  return {
    sx: new Float32Array(capacity * 3),
    sy: new Float32Array(capacity * 3),
    depths: new Float32Array(capacity),
    r: new Uint8Array(capacity),
    g: new Uint8Array(capacity),
    b: new Uint8Array(capacity),
    order: [],
  };
}

/**
 * Renders a normalized `SoftwareGlbMesh` onto a 2D canvas using backface culling,
 * painter's algorithm z-sorting, and multi-light shading matching the WebGL scene.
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
  const { triCount, positions, normals, colors, metalness } = mesh;
  if (triCount === 0 || width <= 0 || height <= 0) return;

  if (scratch.depths.length < triCount) {
    scratch.sx = new Float32Array(triCount * 3);
    scratch.sy = new Float32Array(triCount * 3);
    scratch.depths = new Float32Array(triCount);
    scratch.r = new Uint8Array(triCount);
    scratch.g = new Uint8Array(triCount);
    scratch.b = new Uint8Array(triCount);
  }

  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);

  const halfW = width * 0.5;
  const halfH = height * 0.5;
  const focalLen = halfH / TAN_HALF_FOV;

  const order = scratch.order;
  order.length = 0;

  for (let t = 0; t < triCount; t++) {
    const nBase = t * 3;
    const nx0 = normals[nBase];
    const ny0 = normals[nBase + 1];
    const nz0 = normals[nBase + 2];

    // Rotate normal: Euler(rotX, rotY, 0, 'XYZ') -> Rx * Ry * n
    const nx1 = nx0 * cosY + nz0 * sinY;
    const nz1 = -nx0 * sinY + nz0 * cosY;
    const ny2 = ny0 * cosX - nz1 * sinX;
    const nz2 = ny0 * sinX + nz1 * cosX;

    const pBase = t * 9;
    // Transform vertex 0 for view-space backface check
    const x0 = positions[pBase];
    const y0 = positions[pBase + 1];
    const z0 = positions[pBase + 2];
    const rx0 = x0 * cosY + z0 * sinY;
    const rz0a = -x0 * sinY + z0 * cosY;
    const ry0 = y0 * cosX - rz0a * sinX;
    const rz0 = y0 * sinX + rz0a * cosX;

    const vx0 = -rx0;
    const vy0 = CAM_Y - ry0;
    const vz0 = CAM_Z - rz0;
    if (nx1 * vx0 + ny2 * vy0 + nz2 * vz0 <= 0) continue;

    // Transform vertices 1 and 2
    const x1 = positions[pBase + 3];
    const y1 = positions[pBase + 4];
    const z1 = positions[pBase + 5];
    const rx1 = x1 * cosY + z1 * sinY;
    const rz1a = -x1 * sinY + z1 * cosY;
    const ry1 = y1 * cosX - rz1a * sinX;
    const rz1 = y1 * sinX + rz1a * cosX;

    const x2 = positions[pBase + 6];
    const y2 = positions[pBase + 7];
    const z2 = positions[pBase + 8];
    const rx2 = x2 * cosY + z2 * sinY;
    const rz2a = -x2 * sinY + z2 * cosY;
    const ry2 = y2 * cosX - rz2a * sinX;
    const rz2 = y2 * sinX + rz2a * cosX;

    const dz0 = CAM_Z - rz0;
    const dz1 = CAM_Z - rz1;
    const dz2 = CAM_Z - rz2;
    if (dz0 <= 0.1 || dz1 <= 0.1 || dz2 <= 0.1) continue;

    const sBase = t * 3;
    scratch.sx[sBase] = halfW + (rx0 / dz0) * focalLen;
    scratch.sy[sBase] = halfH - ((ry0 - CAM_Y) / dz0) * focalLen;
    scratch.sx[sBase + 1] = halfW + (rx1 / dz1) * focalLen;
    scratch.sy[sBase + 1] = halfH - ((ry1 - CAM_Y) / dz1) * focalLen;
    scratch.sx[sBase + 2] = halfW + (rx2 / dz2) * focalLen;
    scratch.sy[sBase + 2] = halfH - ((ry2 - CAM_Y) / dz2) * focalLen;

    scratch.depths[t] = (dz0 + dz1 + dz2) / 3;

    // Multi-light shading (ambient + white key + #1d5eae rim + zinc fill + spec)
    const keyDiff = Math.max(0, nx1 * KEY_X + ny2 * KEY_Y + nz2 * KEY_Z);
    const rimDiff = Math.max(0, nx1 * RIM_X + ny2 * RIM_Y + nz2 * RIM_Z);
    const fillDiff = Math.max(0, nx1 * FILL_X + ny2 * FILL_Y + nz2 * FILL_Z);
    const specDot = Math.max(0, nx1 * H_X + ny2 * H_Y + nz2 * H_Z);
    const metal = metalness[t];
    const spec = Math.pow(specDot, 22) * (0.18 + metal * 0.35);

    const baseR = colors[nBase];
    const baseG = colors[nBase + 1];
    const baseB = colors[nBase + 2];

    const diffuseGain = 0.42 + keyDiff * 0.68 + fillDiff * 0.2;
    const lr = baseR * diffuseGain + rimDiff * 0.016 + spec;
    const lg = baseG * diffuseGain + rimDiff * 0.085 + spec;
    const lb = baseB * diffuseGain + rimDiff * 0.32 + spec;

    scratch.r[t] = linearToSrgbByte(lr);
    scratch.g[t] = linearToSrgbByte(lg);
    scratch.b[t] = linearToSrgbByte(lb);

    order.push(t);
  }

  order.sort((a, b) => scratch.depths[b] - scratch.depths[a]);

  ctx.lineWidth = 0.65;
  ctx.lineJoin = 'round';

  for (let i = 0; i < order.length; i++) {
    const t = order[i];
    const sBase = t * 3;
    const colorStr = `rgb(${scratch.r[t]},${scratch.g[t]},${scratch.b[t]})`;
    ctx.fillStyle = colorStr;
    ctx.strokeStyle = colorStr;
    ctx.beginPath();
    ctx.moveTo(scratch.sx[sBase], scratch.sy[sBase]);
    ctx.lineTo(scratch.sx[sBase + 1], scratch.sy[sBase + 1]);
    ctx.lineTo(scratch.sx[sBase + 2], scratch.sy[sBase + 2]);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}
