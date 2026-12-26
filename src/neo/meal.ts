import * as THREE from 'three';

// Short-lived 3D reward props, independent from the fishing inventory.
export function meal(big: boolean) {
  const root = new THREE.Group();
  const materials: THREE.Material[] = [];
  const shapes: THREE.BufferGeometry[] = [];
  const label = document.createElement('canvas');
  label.width = 512;
  label.height = 128;
  const c = label.getContext('2d')!;
  const gradient = c.createLinearGradient(0, 0, 512, 0);
  gradient.addColorStop(0, big ? '#d96840' : '#32b198');
  gradient.addColorStop(0.42, big ? '#ffb76e' : '#adf7d3');
  gradient.addColorStop(1, big ? '#c54226' : '#40ceb0');
  c.fillStyle = gradient;
  c.fillRect(0, 0, 512, 128);
  c.fillStyle = '#fffce2';
  c.beginPath();
  c.ellipse(247, 64, 49, 30, 0, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.moveTo(283, 64);
  c.lineTo(323, 34);
  c.lineTo(323, 94);
  c.fill();
  c.fillStyle = '#80543b';
  c.beginPath();
  c.arc(219, 58, 5, 0, Math.PI * 2);
  c.fill();
  const tex = new THREE.CanvasTexture(label);
  tex.colorSpace = THREE.SRGBColorSpace;
  function add(geo: THREE.BufferGeometry, color: string, y: number, printed = false) {
    const mat = new THREE.MeshBasicMaterial({ color, map: printed ? tex : null });
    const mesh = new THREE.Mesh(geo, mat);
    shapes.push(geo);
    materials.push(mat);
    mesh.position.y = y;
    root.add(mesh);
    return mesh;
  }
  if (big) {
    add(new THREE.CylinderGeometry(0.235, 0.235, 0.205, 48), '#ffffff', -0.145, true).rotation.y = Math.PI;
    for (const y of [-0.04, -0.245]) add(new THREE.CylinderGeometry(0.245, 0.245, 0.026, 48), '#dbe3df', y);
    add(new THREE.CylinderGeometry(0.214, 0.214, 0.022, 48), '#914932', -0.026);
    for (let i = 0; i < 8; i++) {
      const piece = add(new THREE.SphereGeometry(0.065, 12, 8), i % 2 ? '#f9ad78' : '#f39464', -0.01);
      piece.scale.y = 0.62;
      piece.position.x = Math.sin(i * 2.4) * 0.14;
      piece.position.z = Math.cos(i * 2.4) * 0.14;
    }
  } else {
    add(new THREE.BoxGeometry(0.17, 0.53, 0.055), '#ffffff', -0.31, true);
    for (const y of [-0.57, -0.066]) add(new THREE.BoxGeometry(0.19, 0.05, 0.057), '#288976', y);
    add(new THREE.SphereGeometry(0.052, 12, 10), '#ffb188', -0.026);
  }
  root.rotation.x = 0.16;
  return {
    root,
    dispose() {
      root.removeFromParent();
      shapes.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      tex.dispose();
    },
  };
}
