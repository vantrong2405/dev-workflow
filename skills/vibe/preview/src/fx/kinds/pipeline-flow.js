// Five sales pipeline layers with one marker moving from intake to closing.
import { THREE } from "../kit.js";

export default {
  options: { fov: 33, cameraZ: 5.8, stillTime: 1.5 },
  setup({ scene, theme }) {
    const stack = new THREE.Group();
    scene.add(stack);
    const surface = new THREE.MeshStandardMaterial({
      color: theme.accent, transparent: true, opacity: .56, roughness: .44, metalness: .17,
    });
    const edge = new THREE.LineBasicMaterial({ color: theme.accent, transparent: true, opacity: .70 });
    for (let step = 0; step < 5; step++) {
      const size = 1.0 - step * .154;
      const geometry = new THREE.CylinderGeometry(size, size, .12, 4, 1);
      const stage = new THREE.Mesh(geometry, surface);
      stage.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry), edge));
      stage.position.y = .82 - step * .37;
      stack.add(stage);
    }
    const markerMaterial = new THREE.MeshBasicMaterial({ color: theme.accentInk });
    const marker = new THREE.Mesh(new THREE.SphereGeometry(.13, 16, 10), markerMaterial);
    marker.position.x = .61;
    marker.position.z = .55;
    stack.add(marker);
    scene.add(new THREE.HemisphereLight("#fff9fa", "#9e83c8", 2.6));
    const light = new THREE.DirectionalLight("#fbf7ff", 2.3);
    light.position.set(2, 3, 2);
    scene.add(light);
    return {
      resize(width, height) {
        stack.scale.setScalar(Math.min(1, width / height * 1.1));
      },
      update(time) {
        stack.rotation.set(.30, .48 + Math.sin(time * .65) * .31, -.20);
        marker.position.y = .14 + Math.cos(time * 1.45) * .65;
      },
      onTheme(next) {
        surface.color.copy(next.accent);
        edge.color.copy(next.accent);
        markerMaterial.color.copy(next.accentInk);
      },
    };
  },
};
