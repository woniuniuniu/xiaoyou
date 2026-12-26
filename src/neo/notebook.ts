import { finishes, type Finish } from './finishes';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// The display artwork stays local. No screen capture or desktop permissions.
function citrusDisplay(key:Finish) {
  const palette=finishes[key];
  const [ice,light,core,accent,tip]=palette.bands;
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 600;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = palette.paper;
  ctx.fillRect(0, 0, 960, 600);
  function capsule(col: number, y: number, h: number, colors: string[]) {
    const w = 960 / 7,
      x = col * w + 1;
    const g = ctx.createLinearGradient(x, y, x, y + h);
    if(key!=='citrus') colors=colors===aqua?palette.bands:colors===pale?[light,core,accent,tip,palette.paper]:colors===lime?[ice,light,core]:colors===mint?[core,accent,tip]:[ice,palette.paper,light];
    colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
    ctx.fillStyle = g;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w - 2, h, 68);
    else ctx.rect(x, y, w - 2, h);
    ctx.fill();
    const glow = ctx.createLinearGradient(x, 0, x + w, 0);
    glow.addColorStop(0, palette.edge+'48');
    glow.addColorStop(0.07, '#ffffff28');
    glow.addColorStop(0.7, '#ffffff00');
    glow.addColorStop(1, palette.edge+'48');
    ctx.fillStyle = glow;
    ctx.fill();
  }
  const aqua = ['#fff960', '#ffec00', '#8dda00', '#4ce4bb', '#b5fbef'];
  const pale = ['#ffef08', '#9add00', '#63e8c9', '#fffed3', '#f3f4c5'];
  const lime = ['#ffff5f', '#e9e900', '#9ad805'];
  const mint = ['#88d000', '#67df8a', '#84f6eb'];
  const lemon = ['#ffffe4', '#fcf9b0', '#e0eb00'];
  capsule(0, 0, 600, aqua);
  capsule(1, 0, 365, lime);
  capsule(1, 366, 234, lemon);
  for (const col of [2, 4]) capsule(col, 0, 600, pale);
  capsule(3, 0, 230, mint);
  capsule(3, 231, 138, mint);
  capsule(3, 370, 230, lemon);
  capsule(5, 0, 600, aqua);
  capsule(6, 0, 230, lime);
  capsule(6, 368, 232, mint);
  ctx.fillStyle = '#ffffff99';
  ctx.fillRect(0, 0, 960, 23);
  ctx.fillStyle = '#293525';
  ctx.font = 'bold 14px -apple-system, sans-serif';
  ctx.fillText('   访达    文件    编辑    显示', 16, 17);
  ctx.fillText('09:41', 896, 17);
  ctx.fillStyle = '#ffffff99';
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(293, 540, 374, 54, 17);
  else ctx.rect(293, 540, 374, 54);
  ctx.fill();
  [
    '#2898ed',
    '#fafafa',
    '#3ac164',
    '#229adf',
    '#ffe269',
    '#fff',
    '#e86894',
    '#178efb',
    '#858986',
    '#f8ffff',
  ].forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(302 + i * 36, 550, 32, 32, 8);
    else ctx.rect(302 + i * 36, 550, 32, 32);
    ctx.fill();
  });
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

// The functional key meshes and paw contacts stay in the same local coordinate
// system as the hinge. Positive Z points towards the trackpad.
export function buildNotebook(
  board: THREE.Group, w: number, d: number, resources: { dispose(): void }[], shadow: THREE.Texture, key:Finish,
) {
  function part(
    parent: THREE.Group,
    dimensions: number[],
    position: number[],
    r: number,
    color: string,
    map?: THREE.Texture,
  ) {
    const [width, height, depth] = dimensions;
    const geo = new RoundedBoxGeometry(width, height, depth, 3, r);
    const mat = new THREE.MeshBasicMaterial({ color, map: map ?? null });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.fromArray(position);
    parent.add(mesh);
    resources.push(geo, mat);
    return mesh;
  }
  const finish=finishes[key];
  const depth = w * 0.706;
  const back = -d / 2 - 0.04,
    front = back + depth,
    mid = (front + back) / 2;
  part(board, [w + 0.072, 0.064, depth], [0, 0.013, mid], 0.032, finish.edge);
  const deck = part(board, [w + 0.072, 0.042, depth - 0.006], [0, 0.034, mid], 0.021, finish.metal);
  const { position, normal } = deck.geometry.attributes;
  const colors = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    const intensity =
      0.78 + 0.17 * normal.getY(i) - (0.12 * position.getX(i)) / w - (0.09 * position.getZ(i)) / depth;
    colors.fill(intensity, i * 3, i * 3 + 3);
  }
  deck.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  deck.material.vertexColors = true;
  part(board, [w - 0.092, 0.003, d - 0.085], [0, 0.055, 0], 0.001, finish.lid);
  const padZ = (front + d / 2) / 2 - 0.014;
  part(board, [w * 0.427, 0.008, 0.53], [0, 0.059, padZ], 0.004, finish.edge);
  part(board, [w * 0.419, 0.009, 0.513], [0, 0.061, padZ], 0.004, finish.pad);
  part(board, [0.4, 0.015, 0.024], [0, 0.035, front], 0.007, finish.edge);
  part(board, [w * 0.9, 0.047, 0.063], [0, 0.071, back + 0.032], 0.022, '#292a24');
  const hinge = new THREE.Group();
  hinge.position.set(0, 0.06, back + 0.026);
  hinge.rotation.x = -0.31;
  board.add(hinge);
  const height = w * 0.66;
  part(hinge, [w + 0.065, height, 0.044], [0, height / 2, 0], 0.022, finish.lid);
  part(hinge, [w + 0.046, height - 0.017, 0.036], [0, height / 2, 0.018], 0.018, '#141511');
  const screen = citrusDisplay(key);
  resources.push(screen);
  part(hinge, [w - 0.077, height - 0.134, 0.009], [0, height / 2 + 0.018, 0.038], 0.004, '#fff', screen);
  part(hinge, [0.028, 0.028, 0.009], [0, height - 0.027, 0.036], 0.004, '#35424d');

  // Project the contact shadows into the same local space as the keyboard.
  // The white paw would otherwise blend into the white keycaps.
  const plane = new THREE.PlaneGeometry(0.68, 0.63);
  resources.push(plane);
  function pawShadow() {
    const mat = new THREE.MeshBasicMaterial({ map: shadow, depthWrite: false, transparent: true });
    resources.push(mat);
    const mesh = new THREE.Mesh(plane, mat);
    mesh.name = "paw-contact";
    mesh.rotation.x = -Math.PI / 2;
    mesh.visible = false;
    board.add(mesh);
    return mesh;
  }
  const left = pawShadow(), right = pawShadow();
  const local = new THREE.Vector3();
  const inverse = new THREE.Matrix4();
  function project(mesh: typeof left, world: THREE.Vector3) {
    const { x, y, z } = local.copy(world).applyMatrix4(inverse);
    mesh.visible = Math.abs(x) < w / 2 - 0.15 && z > back + 0.1 && z < front - 0.1 && y < 0.6 && y > 0.05;
    if (mesh.visible) {
      mesh.position.set(x, 0.068, z);
      mesh.material.opacity = THREE.MathUtils.clamp(1.2 - 2 * y, 0, 0.95);
    }
  }
  return {
    padZ,
    placePaws(a: THREE.Vector3, b: THREE.Vector3) {
      inverse.copy(board.matrixWorld).invert();
      project(left, a);
      project(right, b);
    },
  };
}
