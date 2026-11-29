// 3D bar chart. config: { values: [12, 18, 9, 22], labels: ['T1', 'T2', ...], unit: 'tr', highlight: 3 }
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { THREE, canvasTexture } from '../kit.js';
import { css, ease, label, studio } from '../ui-common.js';

export default {
  options: { fov: 32, cameraZ: 7.2, stillTime: 3 },
  setup({ scene, camera, config, theme }) {
    const values = (config.values ?? [8, 12, 9, 15, 11, 18, 14]).map(Number);
    const labels = config.labels ?? values.map((_, i) => `${i + 1}`);
    const highlight = config.highlight ?? values.indexOf(Math.max(...values));
    const max = Math.max(...values, 1);
    const n = values.length;
    const gap = 0.32;
    const width = Math.min(0.62, 4.6 / n - gap);
    const span = n * width + (n - 1) * gap;
    studio(scene, theme);
    camera.position.set(0, 2.6, 7.2);
    camera.lookAt(0, 0.75, 0);

    const chart = new THREE.Group();
    scene.add(chart);
    const floorTexture = canvasTexture(512, 256, (g, w, h) => { g.fillStyle = css(theme.panel.clone().lerp(theme.accentSoft, 0.45)); g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,120,140,0.28)'; g.lineWidth = 2; for (let x = 0; x <= w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
    const floor = new THREE.Mesh(new RoundedBoxGeometry(span + 1.2, 0.08, 2.2, 2, 0.04), new THREE.MeshStandardMaterial({ map: floorTexture, roughness: 0.9 }));
    floor.position.y = -0.04;
    chart.add(floor);

    const bars = values.map((value, i) => {
      const color = i === highlight ? theme.accent.clone() : theme.accent.clone().lerp(theme.accentSoft, 0.55);
      const mesh = new THREE.Mesh(new RoundedBoxGeometry(width, 1, width, 4, Math.min(0.12, width / 4)), new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.08 }));
      mesh.position.x = -span / 2 + width / 2 + i * (width + gap);
      chart.add(mesh);
      const tag = label(labels[i] ?? '', { size: 0.26, color: css(theme.muted) });
      tag.position.set(mesh.position.x, -0.3, 1.3);
      chart.add(tag);
      const top = label(`${value}${config.unit ?? ''}`, { size: 0.24, color: css(i === highlight ? theme.accentInk : theme.ink), weight: 700 });
      chart.add(top);
      return { mesh, top, height: 0.3 + (value / max) * 1.9, delay: i * 0.09 };
    });

    return {
      update(t, dt, ctx) {
        for (const bar of bars) {
          const h = Math.max(0.02, bar.height * ease((t - bar.delay) / 1.4));
          bar.mesh.scale.y = h;
          bar.mesh.position.y = h / 2;
          bar.top.position.set(bar.mesh.position.x, h + 0.25, 0);
          bar.top.material.opacity = ease((t - bar.delay - 0.8) / 0.6);
        }
        chart.rotation.y = Math.sin(t * 0.35) * 0.18 + ctx.pointer.x * 0.25;
      },
      resize(w, h) { chart.scale.setScalar(Math.min(1, (w / h) / 1.45)); },
    };
  },
};
