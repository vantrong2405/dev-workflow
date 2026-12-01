import { THREE } from '../kit.js';

// A pair of dimensional conversation bubbles, drawn locally for offline export.
export default {
  options: { fov: 36, cameraZ: 6, stillTime: 1 },
  setup({ scene, camera }) {
    const group = new THREE.Group();
    scene.add(group);
    const bubble = (color, x, y, scale) => {
      const shape = new THREE.Shape();
      shape.moveTo(-.75, -.34);
      shape.quadraticCurveTo(-.9, -.34, -.9, -.18);
      shape.lineTo(-.9, .2);
      shape.quadraticCurveTo(-.9, .36, -.74, .36);
      shape.lineTo(.74, .36);
      shape.quadraticCurveTo(.9, .36, .9, .2);
      shape.lineTo(.9, -.18);
      shape.quadraticCurveTo(.9, -.34, .74, -.34);
      shape.lineTo(-.35, -.34);
      shape.lineTo(-.61, -.55);
      shape.lineTo(-.56, -.34);
      shape.closePath();
      const mesh = new THREE.Mesh(
        new THREE.ExtrudeGeometry(shape, { depth: .16, bevelEnabled: true, bevelThickness: .035, bevelSize: .035, bevelSegments: 3 }),
        new THREE.MeshStandardMaterial({ color, roughness: .35, metalness: .08 }),
      );
      mesh.position.set(x, y, 0);
      mesh.scale.setScalar(scale);
      group.add(mesh);
      const dots = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .35 });
      for (let i = 0; i < 3; i++) {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(.07, 20, 12), dots);
        dot.position.set(-.3 + i * .3, 0, .22);
        mesh.add(dot);
      }
    };
    bubble('#7651cf', -.36, .55, 1);
    bubble('#d4a45c', .48, -.48, .82);
    scene.add(new THREE.HemisphereLight('#fffaf2', '#8f80b1', 2.2));
    const light = new THREE.DirectionalLight('#ffffff', 2.3);
    light.position.set(-3, 4, 5);
    scene.add(light);
    return {
      resize(width, height) {
        const visibleHeight = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
        const visibleWidth = visibleHeight * width / height;
        group.scale.setScalar(Math.min(visibleWidth / 2.7, visibleHeight / 2.5, 1.1));
      },
      update(_time, _delta, { pointer, reduced }) {
        group.rotation.set(reduced ? 0 : pointer.y * .035, reduced ? -.12 : -.12 + pointer.x * .05, 0);
      },
    };
  },
};
