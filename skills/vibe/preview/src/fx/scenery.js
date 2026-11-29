import { THREE } from './kit.js';

export function lightScene(scene) {
  scene.add(new THREE.HemisphereLight(0xfffaf5, 0x526181, 2.2));
  const key = new THREE.DirectionalLight(0xffffff, 2.35);
  key.position.set(-3, 4, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xa8cbff, 1.35);
  rim.position.set(3, 1, -3);
  scene.add(rim);
}

export function fitScene(group, camera, width, height, horizontalRadius, verticalRadius) {
  const halfHeight = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
  const halfWidth = halfHeight * width / height;
  group.scale.setScalar(Math.min(halfWidth / horizontalRadius, halfHeight / verticalRadius, 1.35));
}
