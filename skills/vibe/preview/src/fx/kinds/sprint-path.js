// An isometric sprint path across four milestones, with a moving progress bead.
import { THREE } from "../kit.js";

export default {
  options: { fov: 34, cameraZ: 6.7, stillTime: 2.8 },
  setup({ scene, theme }) {
    const group = new THREE.Group();
    scene.add(group);
    const path = new THREE.CatmullRomCurve3([
      [-1.44, -.5, .49], [-.92, .08, .25], [-.35, .09, -.32], [.22, -.31, -.34],
      [.79, -.29, .21], [1.28, .3, .18],
    ].map(point => new THREE.Vector3(...point)));
    const wireMaterial = new THREE.MeshStandardMaterial({
      color: theme.accent, roughness: .45, metalness: .16,
    });
    const pathMesh = new THREE.Mesh(new THREE.TubeGeometry(path, 48, .049, 9, false), wireMaterial);
    group.add(pathMesh);
    const diamond = new THREE.OctahedronGeometry(.23, 0);
    const blockMaterial = new THREE.MeshStandardMaterial({
      color: theme.chart[2], roughness: .45, metalness: .13,
    });
    const stones = [0, .31, .64, 1].map((distance, index) => {
      const station = new THREE.Mesh(diamond, blockMaterial);
      station.position.copy(path.getPoint(distance));
      station.scale.setScalar(index === 3 ? 1.24 : .93);
      group.add(station);
      return station;
    });
    const markerMaterial = new THREE.MeshBasicMaterial({ color: theme.accentInk });
    const marker = new THREE.Mesh(new THREE.SphereGeometry(.115, 16, 12), markerMaterial);
    group.add(marker);
    scene.add(new THREE.HemisphereLight("#fff6ff", "#a489de", 2.4));
    const light = new THREE.DirectionalLight("#fbf5ff", 2.55);
    light.position.set(2, 5, 3);
    scene.add(light);
    return {
      resize(width, height) {
        group.scale.setScalar(Math.min(1.22, width / height * 1.13));
      },
      update(time) {
        group.rotation.set(.46, .28 + Math.sin(time * .43) * .25, .14);
        marker.position.copy(path.getPoint((1 - Math.cos(time * 1.1)) / 2));
        stones.forEach((stone, index) => { stone.rotation.y = time * .34 + index * .43; });
      },
      onTheme(next) {
        wireMaterial.color.copy(next.accent);
        blockMaterial.color.copy(next.chart[2]);
        markerMaterial.color.copy(next.accentInk);
      },
    };
  },
};
