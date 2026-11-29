// An open, empty parcel floating with sparkles: for empty states (empty cart, no results, no tickets ...).
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { THREE } from '../kit.js';
import { sparkles, studio } from '../ui-common.js';

export default {
  options: { fov: 32, cameraZ: 6.2, stillTime: 1.2 },
  setup({ scene, camera, theme }) {
    studio(scene, theme);
    camera.position.set(0, 2.2, 6.2);
    camera.lookAt(0, 0.2, 0);
    const box = new THREE.Group();
    scene.add(box);
    const outside = new THREE.MeshStandardMaterial({ color: theme.dark ? theme.accent.clone().lerp(new THREE.Color('#ffffff'), 0.35) : theme.accentSoft.clone().lerp(theme.accent, 0.35), roughness: 0.55 });
    const inside = new THREE.MeshStandardMaterial({ color: theme.accent.clone().multiplyScalar(0.55), roughness: 0.8 });
    const size = 1.5;
    const wall = 0.06;
    const bottom = new THREE.Mesh(new RoundedBoxGeometry(size, wall, size, 2, 0.02), inside);
    bottom.position.y = -size / 2;
    box.add(bottom);
    const walls = [[0, size / 2, 0], [0, -size / 2, 0], [size / 2, 0, Math.PI / 2], [-size / 2, 0, Math.PI / 2]];
    walls.forEach(([x, z, rot]) => {
      const mesh = new THREE.Mesh(new RoundedBoxGeometry(size, size, wall, 2, 0.02), [outside, outside, outside, outside, outside, inside]);
      mesh.position.set(x, 0, z);
      mesh.rotation.y = rot;
      box.add(mesh);
      // Flap hinged on the top edge, opened outward.
      const flap = new THREE.Mesh(new RoundedBoxGeometry(size * 0.98, size * 0.5, wall, 2, 0.02), outside);
      const hinge = new THREE.Group();
      hinge.position.set(x, size / 2, z);
      hinge.rotation.y = rot;
      flap.position.y = size * 0.25;
      hinge.add(flap);
      hinge.rotateX((z > 0 || x > 0 ? 1 : -1) * (rot ? -1 : 1) * 0.85);
      box.add(hinge);
    });
    box.rotation.set(0.15, -0.6, 0);
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.25, 48), new THREE.MeshBasicMaterial({ color: theme.accent.clone().multiplyScalar(0.4), transparent: true, opacity: 0.16, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -1.25;
    scene.add(shadow);
    const glints = sparkles(22, 1.9, theme.accent.clone());
    scene.add(glints);
    return {
      update(t, dt, ctx) {
        box.position.y = Math.sin(t * 1.4) * 0.1;
        box.rotation.y = -0.6 + Math.sin(t * 0.5) * 0.25 + ctx.pointer.x * 0.3;
        shadow.scale.setScalar(1 - Math.sin(t * 1.4) * 0.06);
        glints.rotation.y = t * 0.25;
        glints.material.opacity = 0.6 + Math.sin(t * 2) * 0.3;
      },
      resize(w, h) { const s = Math.min(1, (w / h) / 1.1); box.scale.setScalar(s); shadow.scale.setScalar(s); },
    };
  },
};
