// A 3D check badge with confetti: payment done, booking confirmed, order placed.
import { THREE } from '../kit.js';
import { ease, studio } from '../ui-common.js';

export default {
  options: { fov: 32, cameraZ: 6, stillTime: 1.6 },
  setup({ scene, theme }) {
    studio(scene, theme);
    const badge = new THREE.Group();
    scene.add(badge);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.28, 64), new THREE.MeshStandardMaterial({ color: theme.accent.clone(), roughness: 0.3, metalness: 0.1 }));
    disc.rotation.x = Math.PI / 2;
    badge.add(disc);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.06, 16, 96), new THREE.MeshStandardMaterial({ color: theme.accentSoft.clone(), roughness: 0.4 }));
    badge.add(ring);
    const path = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.48, 0.02, 0.2), new THREE.Vector3(-0.14, -0.32, 0.2), new THREE.Vector3(0.5, 0.36, 0.2)], false, 'catmullrom', 0.01);
    const check = new THREE.Mesh(new THREE.TubeGeometry(path, 48, 0.1, 16, false), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.25 }));
    badge.add(check);
    const colors = [theme.accent, ...theme.chart].map(c => c.clone());
    const pieces = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.11, 0.18), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.6 }), 90);
    const seeds = Array.from({ length: 90 }, (_, i) => ({ a: (i / 90) * Math.PI * 2 + i, speed: 1.6 + (i % 7) * 0.35, spin: 1 + (i % 5), lift: 0.6 + (i % 4) * 0.3, offset: (i % 9) / 9 }));
    seeds.forEach((_, i) => pieces.setColorAt(i, colors[i % colors.length]));
    scene.add(pieces);
    const matrix = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const p = new THREE.Vector3();
    const s = new THREE.Vector3(1, 1, 1);
    return {
      update(t, dt, ctx) {
        const pop = ease(t / 0.7);
        badge.scale.setScalar(0.6 + pop * 0.4 + Math.sin(t * 2) * 0.015);
        badge.rotation.y = Math.sin(t * 0.8) * 0.35 + ctx.pointer.x * 0.3;
        seeds.forEach((seed, i) => {
          const u = ((t * 0.32 + seed.offset) % 1);
          const r = 1.4 + u * seed.speed;
          p.set(Math.cos(seed.a) * r, Math.sin(seed.a) * r * 0.75 + seed.lift - u * u * 2.2, -0.5 + Math.sin(seed.a * 3) * 0.6);
          e.set(t * seed.spin, t * seed.spin * 0.7, seed.a);
          q.setFromEuler(e);
          matrix.compose(p, q, s.setScalar(1 - u * 0.5));
          pieces.setMatrixAt(i, matrix);
        });
        pieces.instanceMatrix.needsUpdate = true;
      },
      resize(w, h) { const k = Math.min(1, (w / h) / 1.1); badge.position.y = 0; scene.scale.setScalar(k); },
    };
  },
};
