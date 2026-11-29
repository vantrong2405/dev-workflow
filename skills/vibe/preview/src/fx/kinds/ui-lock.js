// A 3D padlock inside a shield halo: security, sign-in, privacy and payment-safety sections.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { THREE } from '../kit.js';
import { sparkles, studio } from '../ui-common.js';

export default {
  options: { fov: 32, cameraZ: 6.4, stillTime: 1.8 },
  setup({ scene, theme }) {
    studio(scene, theme);
    const lock = new THREE.Group();
    scene.add(lock);
    const body = new THREE.Mesh(new RoundedBoxGeometry(1.7, 1.35, 0.62, 5, 0.18), new THREE.MeshStandardMaterial({ color: theme.accent.clone(), roughness: 0.28, metalness: 0.2 }));
    body.position.y = -0.45;
    lock.add(body);
    const metal = new THREE.MeshStandardMaterial({ color: theme.accentSoft.clone().lerp(new THREE.Color('#d9dde6'), 0.5), roughness: 0.22, metalness: 0.85 });
    const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.12, 20, 64, Math.PI), metal);
    shackle.position.y = 0.55;
    lock.add(shackle);
    [-0.55, 0.55].forEach(x => { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.45, 24), metal); leg.position.set(x, 0.33, 0); lock.add(leg); });
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.1, 32), new THREE.MeshStandardMaterial({ color: theme.accent.clone().multiplyScalar(0.25) }));
    hole.rotation.x = Math.PI / 2; hole.position.set(0, -0.3, 0.31);
    lock.add(hole);
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.32, 0.1), hole.material);
    slot.position.set(0, -0.52, 0.31);
    lock.add(slot);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.025, 12, 140), new THREE.MeshBasicMaterial({ color: theme.accent.clone(), transparent: true, opacity: 0.35 }));
    scene.add(halo);
    const halo2 = halo.clone(); halo2.scale.setScalar(1.18); halo2.material = halo.material.clone(); halo2.material.opacity = 0.16; scene.add(halo2);
    const glints = sparkles(18, 2.1, theme.accent.clone());
    scene.add(glints);
    return {
      update(t, dt, ctx) {
        lock.rotation.y = Math.sin(t * 0.7) * 0.4 + ctx.pointer.x * 0.35;
        lock.position.y = Math.sin(t * 1.2) * 0.06;
        halo.rotation.z = t * 0.3; halo2.rotation.z = -t * 0.2;
        glints.rotation.z = t * 0.15;
      },
      resize(w, h) { scene.scale.setScalar(Math.min(1, (w / h) / 1.05)); },
    };
  },
};
