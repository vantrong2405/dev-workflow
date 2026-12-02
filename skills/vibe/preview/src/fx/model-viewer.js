import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { THREE, clamp, readTheme, disposeScene } from './kit.js';
import architecture from './kinds/architecture.js';
import showroom from './kinds/showroom.js';

const models = {
  villa: {
    effect: architecture,
    views: {
      exterior: { target: [0, .98, 0], offset: [4.6, 2.8, 7.7], min: 2.8, max: 19 },
      interior: { target: [.18, .35, -.24], offset: [2.4, 2.45, 3.45], min: 1.05, max: 11 },
      upper: { target: [.25, 1.31, -.38], offset: [2.25, 2.35, 3.3], min: .95, max: 10 },
    },
  },
  fastback: {
    effect: showroom,
    views: {
      exterior: { target: [0, .55, 0], offset: [6.8, 2.5, 5.6], min: 2.9, max: 19 },
      interior: { target: [0, .69, .02], offset: [-3.15, 2.75, -3.7], min: 1, max: 12 },
    },
  },
};

function createViewer(host, model) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.autoUpdate = false;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, .05, 100);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.maxPolarAngle = Math.PI * .48;
  const api = model.effect.setup({ scene, renderer, camera, theme: readTheme(host), config: { viewer: true }, reduced: true });
  const orbit = new THREE.Vector3();
  const angles = new THREE.Spherical();
  let view;

  const render = () => renderer.render(scene, camera);
  function resize() {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    if (view) render();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  controls.addEventListener('change', render);
  resize();

  function reset() {
    controls.target.fromArray(view.target);
    controls.minDistance = view.min;
    controls.maxDistance = view.max;
    camera.position.fromArray(view.offset).multiplyScalar(Math.max(1, 1.32 / camera.aspect)).add(controls.target);
    controls.update();
    render();
  }
  function zoom(factor) {
    orbit.subVectors(camera.position, controls.target);
    orbit.setLength(clamp(orbit.length() * factor, view.min, view.max));
    camera.position.copy(controls.target).add(orbit);
    controls.update();
  }
  function keyboard(event) {
    const rotation = { ArrowLeft: [-.14, 0], ArrowRight: [.14, 0], ArrowUp: [0, -.14], ArrowDown: [0, .14] }[event.key];
    if (rotation) {
      event.preventDefault();
      angles.setFromVector3(orbit.subVectors(camera.position, controls.target));
      angles.theta += rotation[0];
      angles.phi = clamp(angles.phi + rotation[1], .08, controls.maxPolarAngle);
      camera.position.copy(controls.target).add(orbit.setFromSpherical(angles));
      controls.update();
    } else if (['+', '=', '-'].includes(event.key)) {
      event.preventDefault();
      zoom(event.key === '-' ? 1.22 : .82);
    }
  }
  host.addEventListener('keydown', keyboard);

  return {
    select(id) {
      view = model.views[id];
      api.setView(id);
      renderer.shadowMap.needsUpdate = true;
      reset();
    },
    reset, zoom,
    dispose() {
      observer.disconnect();
      host.removeEventListener('keydown', keyboard);
      controls.dispose();
      api.dispose?.();
      disposeScene(scene);
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}

const bound = new WeakMap();

export function bindModelViewer(root) {
  if (bound.has(root)) return bound.get(root);
  const model = models[root.dataset.modelViewer];
  const dialog = root.querySelector('dialog');
  const launcher = root.querySelector('[data-model-open]');
  const host = dialog.querySelector('[data-model-canvas]');
  const buttons = [...dialog.querySelectorAll('[data-model-view]')];
  const captions = dialog.querySelectorAll('[data-model-caption]');
  const photos = dialog.querySelectorAll('[data-model-photo]');
  let viewer;

  function select(id) {
    if (!model.views[id]) return;
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.modelView === id)));
    captions.forEach(caption => { caption.hidden = caption.dataset.modelCaption !== id; });
    photos.forEach(photo => { photo.hidden = Boolean(viewer) || photo.dataset.modelPhoto !== id; });
    viewer?.select(id);
  }
  function open() {
    if (dialog.open) return;
    viewer?.dispose();
    dialog.showModal();
    viewer = createViewer(host, model);
    dialog.toggleAttribute('data-fallback', !viewer);
    select(buttons[0].dataset.modelView);
  }
  function close() {
    if (dialog.open) return;
    viewer?.dispose();
    viewer = null;
    launcher.focus({ preventScroll: true });
  }
  function click(event) {
    if (event.target === dialog) {
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
      return;
    }
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.modelView) select(button.dataset.modelView);
    if (button.dataset.modelZoom) viewer?.zoom(button.dataset.modelZoom === 'in' ? .82 : 1.22);
    if (button.hasAttribute('data-model-reset')) viewer?.reset();
  }

  launcher.addEventListener('click', open);
  dialog.addEventListener('click', click);
  dialog.addEventListener('close', close);
  const cleanup = () => {
    launcher.removeEventListener('click', open);
    dialog.removeEventListener('click', click);
    dialog.removeEventListener('close', close);
    if (dialog.open) dialog.close();
    viewer?.dispose();
    viewer = null;
    bound.delete(root);
  };
  bound.set(root, cleanup);
  return cleanup;
}
