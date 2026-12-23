/* AVION's airframe in 3D, from the team's CAD model (assets/avion.glb).
   Loaded on demand by the home page. It renders only when something changes:
   a view is chosen, it is dragged, or it is resized. Nothing runs when idle. */
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../vendor/three/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from '../vendor/three/jsm/environments/RoomEnvironment.js';

// where each label points, in model metres: x right, y up, front of the aircraft at -z
const PINS = {
  cam: [0, -0.02, -0.245], pi: [-0.01, 0.03, -0.02], pod: [0.05, 0.02, 0.06],
  gps: [0, 0.02, 0.223], motor: [0.199, 0.024, 0.199], tube: [0.222, -0.008, 0.02],
  joint: [-0.2, -0.018, -0.2], foot: [-0.235, -0.1, 0.222],
};
// yaw and pitch for each view
const VIEWS = { all: [-0.62, 0.52], see: [-0.3, 0.3], fly: [2.55, 0.62], frame: [0.85, 0.24] };

export async function start(canvas, layer, reduced) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  scene.environmentIntensity = 0.55;
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-2, 5, -3); scene.add(key);
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 10);
  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('./assets/avion.glb');
  const rig = new THREE.Group(); rig.add(gltf.scene); gltf.scene.position.y = 0.02; scene.add(rig);

  let W = 1, H = 1, yaw = VIEWS.all[0], pitch = VIEWS.all[1], ty = yaw, tp = pitch, raf = 0;
  const pins = [...layer.querySelectorAll('[data-pin]')], v = new THREE.Vector3();
  function render() {
    const c = Math.cos(pitch), d = W / H < 1.2 ? 2.15 : 1.72;
    camera.position.set(Math.sin(yaw) * c * d, Math.sin(pitch) * d, -Math.cos(yaw) * c * d);
    camera.lookAt(0, -0.02, 0);
    renderer.render(scene, camera);
    for (const p of pins) {
      if (!p.classList.contains('is-on')) continue;
      v.fromArray(PINS[p.dataset.pin]); v.y += 0.02; v.project(camera);
      const x = (v.x * 0.5 + 0.5) * W, y = (-v.y * 0.5 + 0.5) * H;
      p.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      p.classList.toggle('pin--l', x > W * 0.56);
    }
  }
  function step() {
    raf = 0;
    const dy = Math.atan2(Math.sin(ty - yaw), Math.cos(ty - yaw)), dp = tp - pitch;
    if (reduced || Math.abs(dy) + Math.abs(dp) < 0.002) { yaw = ty; pitch = tp; render(); return; }
    yaw += dy * 0.11; pitch += dp * 0.11; render(); raf = requestAnimationFrame(step);
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(step); };

  let px = null, py = 0;
  canvas.addEventListener('pointerdown', e => { px = e.clientX; py = e.clientY; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (px === null) return;
    ty = yaw - (e.clientX - px) * 0.008; tp = Math.min(1.45, Math.max(-0.15, pitch + (e.pointerType === 'touch' ? 0 : (e.clientY - py) * 0.006)));
    yaw = ty; pitch = tp; px = e.clientX; py = e.clientY; kick();
  });
  const end = () => { px = null; };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); canvas.closest('.air').classList.remove('air--on'); });

  new ResizeObserver(() => {
    const r = canvas.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height);
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix(); render();
  }).observe(canvas);
  return {
    view(k) { [ty, tp] = VIEWS[k] || VIEWS.all; kick(); },
    turn(a) { ty += a; kick(); },
  };
}
