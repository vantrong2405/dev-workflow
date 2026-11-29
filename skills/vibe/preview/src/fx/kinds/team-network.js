// Three small porcelain busts and connecting arcs for the people-ops dashboard.
import { THREE } from "../kit.js";

export default {
  options: { fov: 34, cameraZ: 5.8, stillTime: 2 },
  setup({ scene, theme }) {
    const group = new THREE.Group();
    scene.add(group);
    const porcelain = new THREE.MeshStandardMaterial({
      color: theme.accent, roughness: .58, metalness: .04,
    });
    const edges = new THREE.MeshBasicMaterial({
      color: theme.accent, transparent: true, opacity: .52,
    });
    const secondary = porcelain.clone();
    secondary.color.lerp(new THREE.Color("#b3bc98"), .55);
    const heads = new THREE.SphereGeometry(.25, 20, 14);
    const shoulders = new THREE.SphereGeometry(.38, 20, 14, 0, Math.PI * 2, 0, Math.PI * .52);
    for (const [x, y, z, size] of [[-.65, -.29, .1, .76], [0, .21, 0, 1.12], [.63, -.25, .23, .76]]) {
      const lead = x === 0;
      const parent = new THREE.Group();
      parent.position.set(x, y, z);
      parent.scale.setScalar(size);
      const head = new THREE.Mesh(heads, lead ? porcelain : secondary);
      const bust = new THREE.Mesh(shoulders, lead ? porcelain : secondary);
      head.position.y = .35;
      bust.scale.set(1.18, .77, .74);
      parent.add(head, bust);
      group.add(parent);
    }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.91, .016, 8, 64), edges);
    ring.rotation.x = Math.PI * .42;
    ring.position.y = -.42;
    group.add(ring);
    const pearl = new THREE.Mesh(new THREE.SphereGeometry(.083, 12, 10), edges);
    group.add(pearl);
    scene.add(new THREE.HemisphereLight("#f7fff2", "#787c51", 2.4));
    const light = new THREE.DirectionalLight("#fff8de", 2.8);
    light.position.set(3, 2, 3);
    scene.add(light);
    return {
      resize(width, height) {
        group.scale.setScalar(Math.min(1.23, width / height * 1.2));
      },
      update(time) {
        group.rotation.set(.12, -.32 + Math.sin(time * .52) * .36, .13);
        const angle = time * .85;
        pearl.position.set(Math.cos(angle) * .91, -.42 + Math.sin(angle) * .22, Math.sin(angle) * .87);
      },
      onTheme(next) {
        porcelain.color.copy(next.accent);
        secondary.color.copy(next.accent).lerp(new THREE.Color("#b3bc98"), .55);
        edges.color.copy(next.accent);
      },
    };
  },
};
