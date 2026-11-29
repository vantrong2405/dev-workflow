// Music: a speaker cone ringed by a radial 3D spectrum that pulses with the track. For "now playing" cards and player pages.
// config: { bars?: number (24-64) }
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { THREE } from '../kit.js';
import { studio } from '../ui-common.js';

export default {
  options: { fov: 32, cameraZ: 7.4, stillTime: 2.4 },
  setup({ scene, config, theme }) {
    studio(scene, theme);
    const rig = new THREE.Group();
    rig.rotation.x = -0.42;
    scene.add(rig);

    // Speaker: surround, cone and dust cap turned on a lathe.
    const profile = [[0, 0.32], [0.28, 0.3], [0.36, 0.22], [0.42, 0.12], [0.9, -0.12], [0.98, -0.08], [1.06, 0.02], [1.1, 0], [1.12, -0.1]].map(([x, y]) => new THREE.Vector2(x, y));
    const coneMaterial = new THREE.MeshStandardMaterial({ color: theme.ink.clone().lerp(theme.accent, 0.25), roughness: 0.55, metalness: 0.2 });
    const cone = new THREE.Mesh(new THREE.LatheGeometry(profile, 64), coneMaterial);
    cone.rotation.x = Math.PI / 2;
    rig.add(cone);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: theme.accent.clone(), roughness: 0.25, metalness: 0.35 }));
    cap.rotation.x = Math.PI / 2;
    cap.position.z = 0.28;
    rig.add(cap);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.06, 16, 96), new THREE.MeshStandardMaterial({ color: theme.accentSoft.clone(), roughness: 0.3, metalness: 0.6 }));
    rig.add(rim);

    // Radial spectrum.
    const count = Math.max(24, Math.min(64, Number(config.bars) || 44));
    const bars = new THREE.InstancedMesh(new RoundedBoxGeometry(0.1, 1, 0.14, 2, 0.04), new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.1 }), count);
    const palette = [theme.accent, ...theme.chart.slice(0, 3)].map(c => c.clone());
    const color = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const u = (i / count) * (palette.length - 1);
      const k = Math.floor(u);
      color.copy(palette[k]).lerp(palette[Math.min(k + 1, palette.length - 1)], u - k);
      bars.setColorAt(i, color);
    }
    rig.add(bars);
    const seeds = Array.from({ length: count }, (_, i) => ({ a: (i / count) * Math.PI * 2, f: 1.4 + ((i * 7) % 11) * 0.23, p: (i * 2.39) % (Math.PI * 2) }));
    const matrix = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const z = new THREE.Vector3(0, 0, 1);
    const p = new THREE.Vector3();
    const s = new THREE.Vector3();

    return {
      update(t, dt, ctx) {
        const beat = Math.pow(Math.max(0, Math.sin(t * 4.2)), 6);
        seeds.forEach((seed, i) => {
          const level = 0.18 + 0.32 * (0.5 + 0.5 * Math.sin(t * seed.f + seed.p)) + 0.22 * (0.5 + 0.5 * Math.sin(seed.a * 3 + t * 1.3)) + beat * 0.25;
          const r = 1.32 + level / 2;
          q.setFromAxisAngle(z, seed.a - Math.PI / 2);
          p.set(Math.cos(seed.a) * r, Math.sin(seed.a) * r, 0);
          matrix.compose(p, q, s.set(1, level, 1));
          bars.setMatrixAt(i, matrix);
        });
        bars.instanceMatrix.needsUpdate = true;
        cone.position.z = beat * 0.06;
        cap.position.z = 0.28 + beat * 0.08;
        rig.rotation.y = Math.sin(t * 0.4) * 0.22 + ctx.pointer.x * 0.25;
        rig.rotation.z = t * 0.05;
      },
      resize(w, h) { rig.scale.setScalar(Math.min(1, (w / h) / 1.05)); },
    };
  },
};
