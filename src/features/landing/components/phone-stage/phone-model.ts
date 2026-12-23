import * as THREE from 'three';

export type Screen = 'polls' | 'personal' | 'group';

function outline(width: number, height: number, r: number) {
  const shape = new THREE.Shape();
  const x = width / 2 - r,
    y = height / 2 - r;
  const half = Math.PI / 2;
  shape.absarc(x, y, r, 0, half, false);
  shape.absarc(-x, y, r, half, 2 * half, false);
  shape.absarc(-x, -y, r, 2 * half, 3 * half, false);
  shape.absarc(x, -y, r, 3 * half, 4 * half, false);
  shape.closePath();
  return shape;
}

export function createPhone(map: THREE.CanvasTexture, screen: Screen) {
  const phone = new THREE.Group();

  // A narrow studio reflection along the rails, without an HDR environment map.
  const strip = document.createElement('canvas');
  strip.width = 2;
  strip.height = 256;
  const ctx = strip.getContext('2d')!;
  const gradient = ctx.createLinearGradient(0, 0, 0, 256);
  for (const [stop, color] of [
    [0, '#444962'],
    [0.07, '#ffffff'],
    [0.1, '#858da5'],
    [0.32, '#d7e1ff'],
    [0.55, '#737992'],
    [0.7, '#a5acc2'],
    [0.86, '#ffffff'],
    [0.94, '#505775'],
    [1, '#dddff0'],
  ] as const)
    gradient.addColorStop(stop, color);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 2, 256);
  const reflection = new THREE.CanvasTexture(strip);
  reflection.colorSpace = THREE.SRGBColorSpace;
  const metal = new THREE.MeshPhongMaterial({
    color: screen === 'group' ? 0x8cbeed : 0xffffff,
    specular: 0xffffff,
    shininess: 64,
  });
  const graphite = new THREE.MeshPhongMaterial({
    color: 0x10111b,
    shininess: 60,
  });
  const black = new THREE.MeshBasicMaterial({ color: 0x060609 });
  const resources = new Set<THREE.BufferGeometry | THREE.Material>();
  function add(
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
  ) {
    resources.add(geometry);
    resources.add(material);
    const part = new THREE.Mesh(geometry, material);
    part.position.set(x, y, z);
    phone.add(part);
    return part;
  }
  function shell(
    w: number,
    h: number,
    r: number,
    depth: number,
    bevel: number,
  ) {
    return new THREE.ExtrudeGeometry(outline(w, h, r), {
      depth,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 5,
      curveSegments: 10,
    });
  }
  const rail = shell(1.94, 4.04, 0.26, 0.17, 0.03);
  const positions = rail.getAttribute('position');
  const railUV = rail.getAttribute('uv');
  for (let i = 0; i < positions.count; i++) {
    railUV.setXY(i, 0.5, 0.5 + positions.getY(i) / 4.1);
  }
  const titanium = metal.clone();
  titanium.map = reflection;
  add(rail, titanium, 0, 0, -0.085);
  const band = new THREE.BoxGeometry(0.003, 0.029, 0.176);
  for (const side of [-1, 1]) {
    for (const y of [-1.57, 1.57]) add(band, metal, side, y, 0);
  }
  add(shell(1.92, 4.02, 0.25, 0.012, 0.014), graphite, 0, 0, 0.114);
  const display = new THREE.ShapeGeometry(outline(1.85, 3.95, 0.22), 16);
  const uv = display.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) / 1.85 + 0.5, uv.getY(i) / 3.95 + 0.5);
  }
  // The phone always faces the camera. Composite the screen after the shell
  // so multisampling cannot mix the nearly coplanar black bezel into the UI.
  function addOverlay(
    geometry: THREE.BufferGeometry,
    color: number,
    x: number,
    y: number,
    z: number,
    order: number,
    texture: THREE.Texture | null = null,
  ) {
    const material = new THREE.MeshBasicMaterial({
      color,
      map: texture,
      depthTest: false,
      depthWrite: false,
    });
    add(geometry, material, x, y, z).renderOrder = order;
  }
  addOverlay(display, 0xffffff, 0, 0, 0.142, 1, map);
  add(
    new THREE.ShapeGeometry(outline(0.32, 0.015, 0.007)),
    black,
    0,
    1.992,
    0.143,
  );
  addOverlay(
    new THREE.ShapeGeometry(outline(0.54, 0.137, 0.068)),
    0x060609,
    0,
    1.855,
    0.145,
    2,
  );
  addOverlay(
    new THREE.CircleGeometry(0.042, 32),
    0x202335,
    0.19,
    1.855,
    0.148,
    3,
  );
  addOverlay(
    new THREE.CircleGeometry(0.023, 32),
    0x394680,
    0.19,
    1.855,
    0.15,
    4,
  );
  addOverlay(
    new THREE.ShapeGeometry(outline(0.57, 0.019, 0.009)),
    0x10111b,
    0,
    -1.92,
    0.145,
    2,
  );

  for (const [side, y, length] of [
    [-1, 1.28, 0.15],
    [-1, 0.89, 0.34],
    [-1, 0.45, 0.34],
    [1, 0.68, 0.53],
  ] as const) {
    add(
      new THREE.ShapeGeometry(outline(0.105, length + 0.052, 0.05)),
      graphite,
      side * 1.002,
      y,
      0,
    ).rotation.y = (side * Math.PI) / 2;
    add(
      shell(0.062, length, 0.03, 0.021, 0.009),
      metal,
      side * 0.995,
      y,
      0,
    ).rotation.y = (side * Math.PI) / 2;
  }
  add(
    new THREE.ShapeGeometry(outline(0.32, 0.078, 0.039)),
    black,
    0,
    -2.051,
    0,
  ).rotation.x = Math.PI / 2;
  const hole = new THREE.CircleGeometry(0.019, 16);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      add(hole, black, side * (0.31 + i * 0.073), -2.051, 0).rotation.x =
        Math.PI / 2;
    }
  }
  return {
    phone,
    dispose: () => {
      resources.forEach((resource) => resource.dispose());
      map.dispose();
      reflection.dispose();
    },
  };
}
