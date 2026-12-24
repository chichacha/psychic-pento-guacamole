import { THREE, IDS, reduced, $, json, model, createStage, makeTray } from './scene.js';

const stage = createStage($('stage'));
const board = new THREE.Group();
board.rotation.set(-.15, .10, 0);
stage.scene.add(board);

const moving = new Map();
let width = 10, height = 6;
let solutions = [], current = 0, timer = null, flat = false;

function stop() {
  clearInterval(timer);
  timer = null;
  $('play').textContent = '▶ 自動で見る';
  $('play').setAttribute('aria-pressed', 'false');
}
function show(index, jump = false) {
  if (!solutions.length) return;
  current = ((index % solutions.length) + solutions.length) % solutions.length;
  const solution = solutions[current];
  for (const {id, cells} of solution.pieces) {
    const cubes = moving.get(id);
    cells.forEach((cell, i) => {
      const cube = cubes[i];
      cube.userData.target.set(cell % width - (width - 1) / 2, (height - 1) / 2 - Math.floor(cell / width), 0);
      if (jump || reduced) cube.position.copy(cube.userData.target);
    });
  }
  $('number').value = $('slider').value = String(current + 1);
  $('solution-id').textContent = solution.id;
  $('level').textContent = 'レベル ' + solution.level;
  $('progress').textContent = `${current + 1} / ${solutions.length.toLocaleString('ja-JP')} の解`;
}

function go(index) { stop(); show(index); }
$('prev').onclick = () => go(current - 1);
$('next').onclick = () => go(current + 1);
$('random').onclick = () => go(current + 1 + Math.floor(Math.random() * Math.max(1, solutions.length - 1)));
$('slider').oninput = e => go(Number(e.target.value) - 1);
$('number').onchange = e => go(THREE.MathUtils.clamp(Math.round(Number(e.target.value) || 1), 1, solutions.length) - 1);
$('play').onclick = () => {
  if (timer !== null) return stop();
  $('play').textContent = '■ 止める';
  $('play').setAttribute('aria-pressed', 'true');
  show(current + 1);
  timer = setInterval(() => show(current + 1), 2200);
};
$('view').onclick = () => {
  flat = !flat;
  $('view').textContent = flat ? '斜めから見る' : '正面から見る';
  $('view').setAttribute('aria-pressed', String(flat));
};
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });

function validate(file) {
  if (!Number.isInteger(file.width) || !Number.isInteger(file.height) || file.width * file.height !== 60
      || !Array.isArray(file.solutions) || !file.solutions.length) throw new Error('Invalid solution file');
  for (const s of file.solutions) {
    const ids = new Set(), cells = new Set();
    if (!Array.isArray(s.pieces) || s.pieces.length !== IDS.length) throw new Error('Invalid pieces: ' + s.id);
    for (const p of s.pieces) {
      if (!IDS.includes(p.id) || ids.has(p.id) || !Array.isArray(p.cells) || p.cells.length !== 5)
        throw new Error('Invalid piece: ' + s.id);
      ids.add(p.id);
      for (const cell of p.cells) {
        if (!Number.isInteger(cell) || cell < 0 || cell >= file.width * file.height || cells.has(cell))
          throw new Error('Invalid cell: ' + s.id);
        cells.add(cell);
      }
    }
  }
}

try {
  const [kit, file] = await Promise.all([model('kit'), json('models/solutions.json')]);
  validate(file);
  width = file.width;
  height = file.height;
  solutions = file.solutions;
  board.add(makeTray(width, height));
  stage.fit(width + 1.7, height + 1.7);

  const part = name => {
    const original = kit.getObjectByName(name);
    if (!original) throw new Error('Missing ' + name + ' in kit.glb');
    return original.clone(true);
  };
  // Identity is the piece ID, never its row order in the solutions array.
  // The export orders each piece's cells with the face first and letter last.
  for (const id of IDS) {
    const cubes = Array.from({length: 5}, () => {
      const cube = part('cube_' + id);
      cube.userData.target = new THREE.Vector3();
      board.add(cube);
      return cube;
    });
    cubes[0].add(part('face_' + id));
    cubes[4].add(part('letter_' + id));
    moving.set(id, cubes);
  }
  $('slider').max = $('number').max = String(solutions.length);
  $('total').textContent = '/ ' + solutions.length.toLocaleString('ja-JP');
  show(0, true);
  $('status').hidden = true;
  for (const id of ['prev','next','play','random','view','slider','number']) $(id).disabled = false;
} catch (error) {
  console.error(error);
  $('status').textContent = 'kit.glb または solutions.json を読み込めませんでした。data/models/ を確認してください。';
}

const clock = new THREE.Clock();
stage.renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), .05);
  if (document.hidden) return;
  const t = reduced ? 1 : 1 - Math.exp(-5 * dt);
  board.rotation.x = THREE.MathUtils.lerp(board.rotation.x, flat ? 0 : -.15, t);
  board.rotation.y = THREE.MathUtils.lerp(board.rotation.y, flat ? 0 : .1, t);
  for (const [pieceIndex, id] of IDS.entries()) {
    for (const cube of moving.get(id) ?? []) {
      const target = cube.userData.target;
      cube.position.x = THREE.MathUtils.lerp(cube.position.x, target.x, t);
      cube.position.y = THREE.MathUtils.lerp(cube.position.y, target.y, t);
      const travel = Math.hypot(target.x - cube.position.x, target.y - cube.position.y);
      const height = reduced ? 0 : Math.min(travel, 1) * (.75 + pieceIndex * .13);
      cube.position.z = THREE.MathUtils.lerp(cube.position.z, height, t);
    }
  }
  stage.renderer.render(stage.scene, stage.camera);
});
