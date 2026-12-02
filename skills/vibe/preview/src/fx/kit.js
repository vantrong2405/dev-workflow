// Stage kit for hero effects (three.js). An effect module in ./kinds/<name>.js exports
//   default { options?: { fov, stillTime, cameraZ }, setup(ctx) -> { update?(t, dt, ctx), resize?(w, h, ctx), onTheme?(theme, ctx), dispose?() } }
// and only builds its scene. This file owns the renderer, resize, pointer, theme colors, reduced motion, pausing offscreen and cleanup.
// Rules that keep exported kits working from file:// : never load external images/models into WebGL (textures from files are blocked there);
// draw textures with a 2D canvas, build geometry procedurally, or use DOM/CSS 3D for photos.
import * as THREE from 'three';
export { THREE };

const token = (style, name, fallback) => style.getPropertyValue(name).trim() || fallback;

export function readTheme(el) {
  const style = getComputedStyle(el);
  const color = (name, fallback) => new THREE.Color(token(style, name, fallback));
  return {
    accent: color('--accent', '#4f46e5'), accentSoft: color('--accent-soft', '#e0e7ff'), accentInk: color('--accent-ink', '#3730a3'),
    canvas: color('--canvas', '#f8fafc'), panel: color('--panel', '#ffffff'), ink: color('--ink', '#0f172a'), muted: color('--muted', '#64748b'),
    chart: [1, 2, 3, 4, 5].map(n => color(`--chart-${n}`, '#6366f1')),
    dark: document.documentElement.classList.contains('dark'),
  };
}

export function disposeScene(scene) {
  scene.traverse(object => {
    object.geometry?.dispose?.();
    const material = object.material;
    (Array.isArray(material) ? material : material ? [material] : []).forEach(item => {
      item.map?.dispose?.();
      item.dispose();
    });
  });
}

export function createStage(host, config, effect) {
  const root = host.closest('[data-fx]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const options = effect.options ?? {};
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  } catch {
    root.dataset.fxReady = 'fallback';
    return null;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.className = 'fx-canvas';
  host.replaceChildren(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(options.fov ?? 45, 1, 0.1, 200);
  camera.position.z = options.cameraZ ?? 4;
  const ctx = { THREE, renderer, scene, camera, host, root, config, reduced: motion.matches, theme: readTheme(host), size: { w: 1, h: 1 }, pointer: { x: 0, y: 0, down: false } };
  const api = effect.setup(ctx) ?? {};

  const resize = () => {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    ctx.size = { w: width, h: height };
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    api.resize?.(width, height, ctx);
    if (!running) draw(ctx.reduced ? still : elapsed);
  };
  const resizer = new ResizeObserver(resize);
  resizer.observe(host);

  const onMove = event => {
    if (ctx.reduced) return;
    const box = root.getBoundingClientRect();
    ctx.pointer.x = ((event.clientX - box.left) / box.width) * 2 - 1;
    ctx.pointer.y = -(((event.clientY - box.top) / box.height) * 2 - 1);
  };
  const onDown = () => { ctx.pointer.down = true; };
  const onUp = () => { ctx.pointer.down = false; };
  root.addEventListener('pointermove', onMove);
  root.addEventListener('pointerdown', onDown);
  addEventListener('pointerup', onUp);
  addEventListener('pointercancel', onUp);

  const themeWatcher = new MutationObserver(() => {
    ctx.theme = readTheme(host);
    api.onTheme?.(ctx.theme, ctx);
    if (!running) draw(ctx.reduced ? still : elapsed);
  });
  themeWatcher.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme', 'data-look'] });

  const still = options.stillTime ?? 4;
  let elapsed = 0;
  let last = null;
  let running = false;
  let frameId = 0;
  let visible = false;
  function draw(t, delta = 0) {
    api.update?.(t, delta, ctx);
    renderer.render(scene, camera);
    root.dataset.fxReady = '1';
  }
  const loop = now => {
    if (!running) return;
    const delta = last === null ? 0 : Math.min(.05, (now - last) / 1000);
    last = now;
    elapsed += delta;
    draw(elapsed, delta);
    frameId = requestAnimationFrame(loop);
  };
  const play = () => { if (!running && !ctx.reduced && visible && !document.hidden) { running = true; frameId = requestAnimationFrame(loop); } };
  const pause = () => { running = false; last = null; cancelAnimationFrame(frameId); };
  const watcher = new IntersectionObserver(([entry]) => { visible = entry.intersectionRatio >= .05; if (visible) play(); else pause(); }, { threshold: .05 });
  watcher.observe(root);
  const onVisibility = () => (document.hidden ? pause() : play());
  const onMotion = () => {
    ctx.reduced = motion.matches;
    if (ctx.reduced) {
      pause();
      Object.assign(ctx.pointer, { x: 0, y: 0, down: false });
      draw(still);
    } else {
      play();
    }
  };
  document.addEventListener('visibilitychange', onVisibility);
  motion.addEventListener('change', onMotion);

  resize();

  return {
    dispose() {
      pause(); resizer.disconnect(); watcher.disconnect(); themeWatcher.disconnect();
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerdown', onDown);
      removeEventListener('pointerup', onUp);
      removeEventListener('pointercancel', onUp);
      document.removeEventListener('visibilitychange', onVisibility);
      motion.removeEventListener('change', onMotion);
      api.dispose?.();
      disposeScene(scene);
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

// Small helper for effects: a 2D-canvas texture (safe on file://).
export function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
