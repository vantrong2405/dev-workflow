// A rolling field of dots: calm motion behind banners, section headers and dark stages. config: { rows: 46, cols: 110, amplitude: 0.35 }
import { THREE, canvasTexture } from '../kit.js';

export default {
  options: { fov: 50, cameraZ: 6, stillTime: 2 },
  setup({ scene, camera, config, theme }) {
    const rows = config.rows ?? 46;
    const cols = config.cols ?? 110;
    const amp = config.amplitude ?? 0.35;
    camera.position.set(0, 1.6, 5.2);
    camera.lookAt(0, -0.4, 0);
    const positions = new Float32Array(rows * cols * 3);
    const colors = new Float32Array(rows * cols * 3);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const dot = canvasTexture(32, 32, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, '#fff'); r.addColorStop(0.6, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
    const material = new THREE.PointsMaterial({ size: 0.065, map: dot, vertexColors: true, transparent: true, depthWrite: false });
    const field = new THREE.Points(geometry, material);
    scene.add(field);
    // Light themes: low dots are a mid tint of the accent (accent-soft vanishes on light banners). Dark themes: accent-soft glows fine.
    const tones = next => [next.dark ? next.accentSoft.clone() : next.accent.clone().lerp(next.panel, 0.55), next.accent.clone()];
    let [low, high] = tones(theme);
    return {
      update(t, dt, ctx) {
        let k = 0;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const x = (c / (cols - 1) - 0.5) * 14;
            const z = (r / (rows - 1) - 0.5) * 7 - 1;
            const y = Math.sin(x * 0.55 + t * 0.9) * amp + Math.cos(z * 0.9 + t * 0.6 + x * 0.12) * amp * 0.8 - 1;
            positions[k] = x; positions[k + 1] = y; positions[k + 2] = z;
            const mix = Math.min(1, Math.max(0, (y + 1 + amp) / (amp * 3.2)));
            colors[k] = low.r + (high.r - low.r) * mix; colors[k + 1] = low.g + (high.g - low.g) * mix; colors[k + 2] = low.b + (high.b - low.b) * mix;
            k += 3;
          }
        }
        geometry.attributes.position.needsUpdate = true;
        geometry.attributes.color.needsUpdate = true;
        field.rotation.y = ctx.pointer.x * 0.12;
      },
      onTheme(next) { [low, high] = tones(next); },
    };
  },
};
