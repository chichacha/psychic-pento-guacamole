import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export { THREE };
export const IDS = [...'FILNPTUVWXYZ'];
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const $ = id => document.getElementById(id);
const data = new URL('../../data/', import.meta.url);

export async function json(path) {
  const response = await fetch(new URL(path, data));
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response.json();
}

// These are the existing Blender exports, not new approximations of the characters.
const loader = new GLTFLoader();
const models = new Map();
export function model(name) {
  if (!models.has(name)) {
    models.set(name, loader.loadAsync(new URL(`models/${name}.glb`, data).href)
      .then(gltf => gltf.scene)
      .catch(error => { models.delete(name); throw error; }));
  }
  return models.get(name);
}

export function createStage(container) {
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 100);
  camera.position.set(0, 0, 25);
  camera.lookAt(0, 0, 0);
  const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  container.append(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xfffcf5, 0xa79ab8, 2.0));
  const key = new THREE.DirectionalLight(0xfff3df, 2.2);
  key.position.set(-4, 7, 8);
  const fill = new THREE.DirectionalLight(0xe1eaff, .85);
  fill.position.set(5, 3, -4);
  scene.add(key, fill);

  // Width/height are world-space dimensions including any desired margin.
  let framing = [12, 8];
  let canvasWidth = 0, canvasHeight = 0;
  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    if (w !== canvasWidth || h !== canvasHeight) {
      renderer.setSize(w, h, false);
      canvasWidth = w;
      canvasHeight = h;
    }
    const aspect = w / h;
    const halfH = Math.max(framing[1] / 2, framing[0] / (2 * aspect));
    camera.top = halfH;
    camera.bottom = -halfH;
    camera.left = -halfH * aspect;
    camera.right = halfH * aspect;
    camera.updateProjectionMatrix();
  }
  function fit(width, height) { framing = [width, height]; resize(); }
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();
  return { scene, renderer, camera, fit };
}

// Backing tray is a separate display element; original GLB geometry/materials are unchanged.
export function makeTray(width, height) {
  const tray = new THREE.Mesh(
    new RoundedBoxGeometry(width + .32, height + .32, .32, 4, .13),
    new THREE.MeshStandardMaterial({ color:0xd7c9bd, roughness:.9 })
  );
  tray.position.z = -.72;
  return tray;
}
