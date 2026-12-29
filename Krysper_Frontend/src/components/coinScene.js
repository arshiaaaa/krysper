/* eslint-disable no-param-reassign -- animation state and the canvas cursor are updated in place */
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

// x, y are positions in scene units; phase keeps the coins from bobbing in step.
const COINS = [
  { x: -1.72, y: -0.35, z: -0.2, scale: 0.45, turn: 0.6, phase: 1 },
  { x: -0.12, y: 0.05, z: 0, scale: 1, turn: 0.45, phase: 0 },
  { x: 1.68, y: 0.95, z: -0.9, scale: 0.5, turn: -0.6, phase: 2 },
  { x: 1.53, y: -1.05, z: 0.3, scale: 0.4, turn: -0.35, phase: 4 },
];

const metal = (color, roughness, extra) => new THREE.MeshStandardMaterial({ color, metalness: 0.9, roughness, ...extra });

const triangle = (a, b, c, material) => {
  const geometry = new THREE.BufferGeometry().setFromPoints([a, b, c].map((p) => new THREE.Vector3(...p)));
  geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, material);
};

// The Ethereum mark in low relief: a faceted upper diamond and a lower chevron.
const buildMark = (gold, violet) => {
  const mark = new THREE.Group();
  const top = [0, 0.66, 0.02];
  const left = [-0.4, 0.02, 0.02];
  const right = [0.4, 0.02, 0.02];
  const ridge = [0, 0.02, 0.16];
  const low = [0, -0.22, 0.02];
  const lowerLeft = [-0.4, -0.08, 0.02];
  const lowerRight = [0.4, -0.08, 0.02];
  const lowerRidge = [0, -0.31, 0.13];
  const tip = [0, -0.66, 0.02];
  [
    [top, left, ridge, gold], [top, ridge, right, violet], [left, low, ridge, violet], [ridge, low, right, gold],
    [lowerLeft, tip, lowerRidge, gold], [lowerRidge, tip, lowerRight, violet], [lowerLeft, lowerRidge, low, violet], [low, lowerRidge, lowerRight, gold],
  ].forEach(([a, b, c, material]) => mark.add(triangle(a, b, c, material)));
  return mark;
};

// A painted gradient keeps the face glossy violet at every angle, instead of mirroring the dark page.
const faceTexture = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  const gradient = context.createLinearGradient(30, 20, 220, 240);
  gradient.addColorStop(0, "#c563ff");
  gradient.addColorStop(0.4, "#8a1fd1");
  gradient.addColorStop(0.75, "#4b0a8c");
  gradient.addColorStop(1, "#a11fc4");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 256, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};

const buildCoin = (materials) => {
  const coin = new THREE.Group();

  const body = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.2, 72), materials.body);
  body.rotation.x = Math.PI / 2;
  coin.add(body);

  // Both faces get a rim, an inner ring and the mark, so a flipped coin still reads.
  [1, -1].forEach((side) => {
    const face = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.93, 0.085, 24, 96), materials.rim);
    rim.position.z = 0.1;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.73, 0.022, 12, 96), materials.rim);
    ring.position.z = 0.105;
    const mark = buildMark(materials.gold, materials.violet);
    mark.position.z = 0.1;
    mark.scale.setScalar(1.08);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.9, 72), materials.face);
    disc.position.z = 0.102;
    face.add(disc, rim, ring, mark);
    if (side === -1) face.rotation.y = Math.PI;
    coin.add(face);
  });

  return coin;
};

/** Draws the coins into `canvas` and returns controls. Throws if WebGL is unavailable. */
export const createCoinScene = (canvas) => {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.55;

  const addLight = (color, intensity, x, y, z) => {
    const light = new THREE.DirectionalLight(color, intensity);
    light.position.set(x, y, z);
    scene.add(light);
  };
  addLight(0xffc46b, 2.4, -3, -1, 3);
  addLight(0xff4da6, 2.2, 3, 2, 2);
  addLight(0x8b5cff, 2, 0, 3, -2);

  const materials = {
    body: metal(0x5a0fa8, 0.3),
    rim: metal(0x9b35e8, 0.18),
    gold: metal(0xffd27a, 0.25, { side: THREE.DoubleSide, flatShading: true, emissive: 0xc26a00, emissiveIntensity: 0.45 }),
    violet: metal(0xe3c2ff, 0.2, { side: THREE.DoubleSide, flatShading: true, emissive: 0x7b2fd6, emissiveIntensity: 0.45 }),
    face: new THREE.MeshStandardMaterial({ metalness: 0.35, roughness: 0.25, emissive: 0xffffff, emissiveIntensity: 0.35 }),
  };
  materials.face.map = faceTexture();
  materials.face.emissiveMap = materials.face.map;

  const coins = COINS.map((config) => {
    const group = buildCoin(materials);
    group.position.set(config.x, config.y, config.z);
    group.scale.setScalar(config.scale);
    scene.add(group);
    return { ...config, group, spin: 0, velocity: 0 };
  });

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();
  let drag = null;
  let hovered = null;
  let frame = 0;
  let previous = 0;

  const coinAt = (event) => {
    const box = canvas.getBoundingClientRect();
    pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, -((event.clientY - box.top) / box.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const [hit] = raycaster.intersectObjects(coins.map((coin) => coin.group), true);
    if (!hit) return null;
    return coins.find((coin) => {
      let node = hit.object;
      while (node && node !== coin.group) node = node.parent;
      return Boolean(node);
    });
  };

  const draw = (time) => {
    const delta = Math.min((time - previous) / 1000 || 0, 0.05);
    previous = time;
    const seconds = time / 1000;

    coins.forEach((coin) => {
      if (drag?.coin !== coin) {
        coin.spin += coin.velocity * delta;
        coin.velocity *= 0.96 ** (delta * 60);
        // Once the flick dies down, settle back to showing a face.
        if (Math.abs(coin.velocity) < 1.5) {
          const nearestFace = Math.round(coin.spin / Math.PI) * Math.PI;
          coin.spin += (nearestFace - coin.spin) * Math.min(delta * 4, 1);
        }
      }
      const sway = reducedMotion ? 0 : Math.sin(seconds * 0.6 + coin.phase) * 0.22;
      const { group } = coin;
      group.rotation.y = coin.spin + coin.turn + sway + pointer.x * 0.25;
      group.rotation.x = -pointer.y * 0.2;
      group.rotation.z = -0.08;
      group.position.y = coin.y + (reducedMotion ? 0 : Math.sin(seconds * 1.1 + coin.phase) * 0.07);
      const target = coin.scale * (hovered === coin ? 1.08 : 1);
      group.scale.setScalar(group.scale.x + (target - group.scale.x) * Math.min(delta * 10, 1));
    });

    renderer.render(scene, camera);
    frame = requestAnimationFrame(draw);
  };

  const onDown = (event) => {
    const coin = coinAt(event);
    if (!coin) return;
    canvas.setPointerCapture(event.pointerId);
    coin.velocity = 0;
    drag = { coin, x: event.clientX, time: event.timeStamp, moved: 0 };
    canvas.style.cursor = "grabbing";
  };

  const onMove = (event) => {
    hovered = coinAt(event);
    canvas.style.cursor = drag ? "grabbing" : (hovered && "grab") || "default";
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const dt = Math.max(event.timeStamp - drag.time, 8) / 1000;
    drag.coin.spin += dx * 0.012;
    drag.coin.velocity = THREE.MathUtils.clamp((dx * 0.012) / dt, -20, 20);
    drag.moved += Math.abs(dx);
    drag.x = event.clientX;
    drag.time = event.timeStamp;
  };

  const onUp = () => {
    // A tap without a drag flips the coin.
    if (drag && drag.moved < 5) drag.coin.velocity = 14;
    drag = null;
    canvas.style.cursor = "default";
  };

  const onCancel = () => { drag = null; };
  const onLeave = () => {
    hovered = null;
    pointer.set(0, 0);
  };

  const events = { pointerdown: onDown, pointermove: onMove, pointerup: onUp, pointercancel: onCancel, pointerleave: onLeave };
  Object.entries(events).forEach(([name, handler]) => canvas.addEventListener(name, handler));

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Pull back on narrow boxes so the side coins stay in frame.
    camera.position.z = Math.max(7, 8.8 / camera.aspect);
    camera.updateProjectionMatrix();
  };
  const resizer = new ResizeObserver(resize);
  resizer.observe(canvas);
  resize();

  // Stop drawing while scrolled out of view.
  const watcher = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry.isIntersecting) frame = requestAnimationFrame(draw);
  });
  watcher.observe(canvas);

  return {
    flip: (direction = 1) => coins.forEach((coin) => Object.assign(coin, { velocity: 14 * direction })),
    dispose: () => {
      cancelAnimationFrame(frame);
      watcher.disconnect();
      resizer.disconnect();
      Object.entries(events).forEach(([name, handler]) => canvas.removeEventListener(name, handler));
      scene.traverse((object) => object.geometry?.dispose());
      Object.values(materials).forEach((material) => material.dispose());
      materials.face.map.dispose();
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
};
