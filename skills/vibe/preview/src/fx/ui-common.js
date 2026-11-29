// Shared bits for the generic `ui-*` effects (3D charts and illustrations used inside cards, empty states, banners, headings).
import { THREE, canvasTexture } from './kit.js';

export const ease = x => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3));

// A text label that always faces the camera. `color` is a CSS color string.
export function label(text, { size = 0.22, color = '#111827', weight = 650, scale = 1, onTop = false } = {}) {
  const font = `${weight} 64px system-ui, -apple-system, "Segoe UI", sans-serif`;
  const probe = document.createElement('canvas').getContext('2d');
  probe.font = font;
  const width = Math.ceil(probe.measureText(text).width) + 24;
  const texture = canvasTexture(width, 88, g => { g.font = font; g.fillStyle = color; g.textBaseline = 'middle'; g.fillText(text, 12, 46); });
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false, depthTest: !onTop }));
  if (onTop) sprite.renderOrder = 10;
  sprite.scale.set(size * scale * width / 88, size * scale, 1);
  return sprite;
}

export const css = color => `#${color.getHexString()}`;

// Soft studio lighting that reads well on light cards and on dark stages.
export function studio(scene, theme) {
  scene.add(new THREE.HemisphereLight(0xffffff, theme.accent.clone().multiplyScalar(0.35), 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(-2.5, 4, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(theme.accentSoft.clone(), 1.2);
  rim.position.set(3, 1.5, -3);
  scene.add(rim);
}

// Little floating sparkles around an illustration.
export function sparkles(count, radius, color) {
  const positions = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + i * 1.7;
    const r = radius * (0.75 + ((i * 37) % 10) / 22);
    positions.push(Math.cos(a) * r, Math.sin(a * 1.3) * radius * 0.6, Math.sin(a) * r * 0.5);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  const dot = canvasTexture(32, 32, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
  return new THREE.Points(geometry, new THREE.PointsMaterial({ color, size: 0.09, map: dot, transparent: true, depthWrite: false }));
}
