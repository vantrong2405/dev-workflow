import { THREE } from '../kit.js';
import { fitScene, lightScene } from '../scenery.js';

export default {
  options: { fov: 39, cameraZ: 5.4, stillTime: 1.6 },
  setup({ scene, camera, theme }) {
    lightScene(scene);
    const group = new THREE.Group();
    scene.add(group);
    const land = new THREE.MeshStandardMaterial({ color: 0x669379, roughness: .83 });
    const water = new THREE.MeshStandardMaterial({ color: 0x53d8dd, roughness: .18, metalness: .3 });
    const birch = new THREE.MeshStandardMaterial({ color: 0xd69765, roughness: .55 });
    const roof = new THREE.MeshStandardMaterial({ color: 0x534b58, roughness: .63 });
    const window = new THREE.MeshStandardMaterial({ color: 0xffd28c, emissive: 0xa75320, emissiveIntensity: .7 });
    const pine = new THREE.MeshStandardMaterial({ color: 0x327163, roughness: .83 });
    const base = new THREE.MeshStandardMaterial({ color: theme.accent.clone().multiplyScalar(.48), roughness: .35, metalness: .27 });
    const add = (geometry, material, x, y, z) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      group.add(mesh);
      return mesh;
    };
    add(new THREE.CylinderGeometry(1.4, 1.3, .22, 64), base, 0, -.64, 0);
    add(new THREE.CylinderGeometry(1.38, 1.38, .08, 64), water, 0, -.51, 0);
    const island = add(new THREE.SphereGeometry(1, 36, 18), land, -.26, -.51, -.24);
    island.scale.set(.99, .25, .92);

    const wall = add(new THREE.BoxGeometry(.94, .57, .72), birch, -.4, .004, -.12);
    wall.rotation.y = -.06;
    const arch = new THREE.Shape();
    arch.moveTo(-.56, 0);
    arch.lineTo(.56, 0);
    arch.lineTo(0, .5);
    arch.closePath();
    const cabinRoof = add(new THREE.ExtrudeGeometry(arch, { depth: .86, bevelEnabled: false }), roof, -.4, .27, -.55);
    cabinRoof.rotation.y = -.06;
    add(new THREE.BoxGeometry(.18, .24, .17), roof, -.13, .57, -.31);
    add(new THREE.BoxGeometry(.23, .235, .04), window, -.67, .02, .252);
    add(new THREE.BoxGeometry(.23, .235, .04), window, -.15, .02, .252);
    add(new THREE.BoxGeometry(.12, .33, .065), roof, -.41, -.106, .25);
    add(new THREE.BoxGeometry(.6, .075, .27), birch, -.35, -.265, .39);
    add(new THREE.BoxGeometry(.46, .047, .23), birch, -.26, -.32, .56);

    const bark = new THREE.MeshStandardMaterial({ color: 0x85654c, roughness: .8 });
    for (const [x, z, height] of [[-.93, -.62, .7], [.52, -.62, .93], [.38, -.95, .65], [.11, -.78, .81], [-1.03, .23, .62]]) {
      add(new THREE.CylinderGeometry(.03, .045, height * .57, 8), bark, x, -.25 + height * .25, z);
      for (const [layer, width] of [[.43, .29], [.62, .23], [.79, .17]]) {
        add(new THREE.ConeGeometry(width, height * .44, 10), pine, x, -.26 + height * layer, z);
      }
    }

    const ripple = Array.from({ length: 3 }, () => {
      const ring = add(new THREE.TorusGeometry(.34, .009, 9, 48), new THREE.MeshBasicMaterial({ color: 0xbef8fb, transparent: true, depthWrite: false }), .68, -.461, .42);
      ring.rotation.x = Math.PI / 2;
      return ring;
    });
    return {
      resize(width, height) { fitScene(group, camera, width, height, 1.65, 1.2); },
      update(time) {
        group.rotation.set(.28, -.45 + Math.sin(time * .38) * .32, -.055);
        group.position.y = Math.sin(time * 1.08) * .064;
        ripple.forEach((ring, index) => {
          const progress = (time * .39 + index / ripple.length) % 1;
          ring.scale.setScalar(.26 + progress * .99);
          ring.material.opacity = .75 * Math.sin(progress * Math.PI);
        });
      },
      onTheme(next) { base.color.copy(next.accent).multiplyScalar(.48); },
    };
  },
};
