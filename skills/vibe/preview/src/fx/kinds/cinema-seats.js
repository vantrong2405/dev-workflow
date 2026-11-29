// A small block of cinema seats in stepped rows, seen from the screen: seat pickers, venue cards and sold-out states.
// config: { rows: 4, cols: 7, taken: [[row, col], ...], selected: [[row, col], ...], soldOut: false, tag: 'Hết vé', scale: 1 }
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { THREE } from '../kit.js';
import { css, label, sparkles, studio } from '../ui-common.js';

export default {
  options: { fov: 30, cameraZ: 9, stillTime: 2.4 },
  setup({ scene, camera, config, theme }) {
    studio(scene, theme);
    const rows = config.rows ?? 4;
    const cols = config.cols ?? 7;
    const key = ([r, c]) => `${r}:${c}`;
    const taken = new Set((config.taken ?? [[0, 1], [0, 2], [1, 4], [2, 0], [2, 5], [3, 3]]).map(key));
    const selected = new Set((config.selected ?? (config.soldOut ? [] : [[2, 2], [2, 3]])).map(key));

    const free = new THREE.MeshStandardMaterial({ color: theme.accentSoft.clone().lerp(theme.accent, 0.22), roughness: 0.6 });
    const busy = new THREE.MeshStandardMaterial({ color: theme.muted.clone().lerp(theme.ink, 0.35), roughness: 0.75 });
    const pick = new THREE.MeshStandardMaterial({ color: theme.accent.clone(), roughness: 0.32, metalness: 0.1, emissive: theme.accent.clone(), emissiveIntensity: 0.18 });
    const frame = new THREE.MeshStandardMaterial({ color: theme.ink.clone().lerp(theme.muted, 0.35), roughness: 0.5, metalness: 0.3 });
    // Shared geometry keeps the whole block well under the triangle budget.
    const cushion = new RoundedBoxGeometry(0.5, 0.13, 0.46, 2, 0.05);
    const back = new RoundedBoxGeometry(0.5, 0.56, 0.11, 2, 0.05);
    const arm = new RoundedBoxGeometry(0.05, 0.22, 0.4, 1, 0.02);

    const hall = new THREE.Group();
    scene.add(hall);
    const bobbing = [];
    const gap = 0.62;
    for (let r = 0; r < rows; r++) {
      // Stadium seating: each row further back sits higher and curves slightly toward the screen.
      const z = r * 0.82;
      const step = new THREE.Mesh(new RoundedBoxGeometry(cols * gap + 0.4, 0.12, 0.8, 1, 0.03), frame);
      step.position.set(0, r * 0.26 - 0.1, z);
      hall.add(step);
      for (let c = 0; c < cols; c++) {
        const id = key([r, c]);
        const material = config.soldOut || taken.has(id) ? busy : selected.has(id) ? pick : free;
        const seat = new THREE.Group();
        const x = (c - (cols - 1) / 2) * gap;
        seat.position.set(x, r * 0.26, z + x * x * 0.06);
        seat.rotation.y = -x * 0.08;
        const base = new THREE.Mesh(cushion, material);
        base.position.y = 0.1;
        const rest = new THREE.Mesh(back, material);
        rest.position.set(0, 0.38, 0.2);
        rest.rotation.x = 0.12;
        seat.add(base, rest);
        if (c === 0 || c === cols - 1) {
          const side = new THREE.Mesh(arm, frame);
          side.position.set(c === 0 ? -0.28 : 0.28, 0.17, 0.02);
          seat.add(side);
        }
        hall.add(seat);
        if (material === pick) bobbing.push({ seat, y: seat.position.y });
      }
    }
    // The screen edge: a lit accent strip in front of row A, nearest the camera.
    const strip = new THREE.Mesh(new RoundedBoxGeometry(cols * gap + 0.6, 0.07, 0.07, 1, 0.03), new THREE.MeshBasicMaterial({ color: theme.accent.clone() }));
    strip.position.set(0, -0.1, -0.7);
    hall.add(strip);

    if (config.soldOut) {
      const tag = label(config.tag ?? 'Hết vé', { size: 0.56, color: css(theme.accent), weight: 750 });
      tag.position.set(0, 2.1, 1.6);
      hall.add(tag);
    }
    const glints = sparkles(18, 2.6, theme.accent.clone());
    glints.position.set(0, 1, 1.2);
    scene.add(glints);

    hall.position.set(0, -0.35, -1.2);
    camera.position.set(0, 3.2, -8.6);
    camera.lookAt(0, 0, 0);
    return {
      update(t, dt, ctx) {
        hall.rotation.y = Math.sin(t * 0.45) * 0.14 + ctx.pointer.x * 0.2;
        bobbing.forEach(({ seat, y }, i) => { seat.position.y = y + Math.max(0, Math.sin(t * 2.2 + i * 0.6)) * 0.08; });
        glints.rotation.y = t * 0.2;
        glints.material.opacity = 0.55 + Math.sin(t * 2) * 0.3;
      },
      resize(w, h) { hall.scale.setScalar(Math.min(1, (w / h) / 1.25) * (config.scale ?? 1)); },
    };
  },
};
