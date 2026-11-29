// A glossy accent sphere with a tilted ring and orbiting satellites: a quiet 3D accent for headings, sign-in and settings pages.
import { THREE } from '../kit.js';
import { studio } from '../ui-common.js';

export default {
  options: { fov: 34, cameraZ: 6, stillTime: 2.2 },
  setup({ scene, theme }) {
    studio(scene, theme);
    const group = new THREE.Group();
    scene.add(group);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.95, 64, 64), new THREE.MeshStandardMaterial({ color: theme.accent.clone(), roughness: 0.22, metalness: 0.15 }));
    group.add(core);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.05, 16, 120), new THREE.MeshStandardMaterial({ color: theme.accentSoft.clone(), roughness: 0.35 }));
    ring.rotation.set(1.15, 0.25, 0);
    group.add(ring);
    const satellites = [0, 1, 2].map(i => {
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.16 + i * 0.05, 32, 32), new THREE.MeshStandardMaterial({ color: (theme.chart[i + 1] ?? theme.accent).clone(), roughness: 0.3 }));
      group.add(mesh);
      return { mesh, r: 1.55 + i * 0.12, speed: 0.6 - i * 0.12, phase: i * 2.1 };
    });
    return {
      update(t, dt, ctx) {
        satellites.forEach(s => {
          const a = t * s.speed + s.phase;
          const local = new THREE.Vector3(Math.cos(a) * s.r, Math.sin(a) * s.r, 0).applyEuler(ring.rotation);
          s.mesh.position.copy(local);
        });
        group.rotation.y = Math.sin(t * 0.4) * 0.3 + ctx.pointer.x * 0.3;
        group.rotation.x = ctx.pointer.y * -0.15;
        core.position.y = Math.sin(t * 1.1) * 0.05;
      },
      resize(w, h) { group.scale.setScalar(Math.min(1, (w / h) / 1.05)); },
    };
  },
};
