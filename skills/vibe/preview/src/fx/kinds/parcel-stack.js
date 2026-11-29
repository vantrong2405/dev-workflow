import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { THREE, canvasTexture } from '../kit.js';
import { fitScene, lightScene } from '../scenery.js';

function makeParcel(width, height, depth, carton, ribbon) {
  const parcel = new THREE.Group();
  const box = new THREE.Mesh(new RoundedBoxGeometry(width, height, depth, 3, .07), carton);
  parcel.add(box);
  const lid = new THREE.Mesh(new RoundedBoxGeometry(width + .045, .13, depth + .045, 2, .045), carton);
  lid.position.y = height / 2 - .015;
  parcel.add(lid);

  const frontRibbon = new THREE.Mesh(new THREE.BoxGeometry(.16, height + .09, depth + .05), ribbon);
  const crossingRibbon = new THREE.Mesh(new THREE.BoxGeometry(width + .055, .026, .16), ribbon);
  crossingRibbon.position.y = height / 2 + .06;
  parcel.add(frontRibbon, crossingRibbon);
  for (const sign of [-1, 1]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(.17, .035, 10, 36), ribbon);
    loop.scale.set(1.3, .68, 1);
    loop.position.set(sign * .19, height / 2 + .17, 0);
    loop.rotation.z = sign * .43;
    parcel.add(loop);
  }
  return parcel;
}

export default {
  options: { fov: 39, cameraZ: 5.2, stillTime: 1.1 },
  setup({ scene, camera, theme }) {
    lightScene(scene);
    const group = new THREE.Group();
    scene.add(group);
    const violet = new THREE.MeshStandardMaterial({ color: theme.accent, metalness: .14, roughness: .36 });
    const lavender = new THREE.MeshStandardMaterial({ color: 0xbeaaff, metalness: .17, roughness: .42 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xffc76a, metalness: .34, roughness: .36 });
    const cream = new THREE.MeshStandardMaterial({ color: 0xffe4bc, metalness: .09, roughness: .42 });
    const main = makeParcel(1.47, .68, 1, lavender, gold);
    main.position.set(-.18, -.48, .14);
    const small = makeParcel(.93, .55, .82, violet, cream);
    small.position.set(.54, .48, .08);
    small.rotation.set(-.12, -.17, .17);
    group.add(main, small);

    const label = new THREE.Mesh(
      new THREE.PlaneGeometry(.49, .25),
      new THREE.MeshBasicMaterial({ map: canvasTexture(384, 188, (ctx, w, h) => {
        ctx.beginPath();
        ctx.roundRect(5, 6, w - 10, h - 12, 19);
        ctx.fillStyle = '#fff5dc';
        ctx.fill();
        ctx.fillStyle = '#3d2b60';
        ctx.font = '800 48px system-ui, sans-serif';
        ctx.fillText('CHỢ XINH', 28, 71);
        for (let i = 0; i < 22; i++) {
          const thickness = 2 + (i * 7 % 5);
          ctx.fillRect(33 + i * 13, 93, thickness, 60);
        }
      }), transparent: true }),
    );
    label.position.set(.36, -.075, .518);
    label.rotation.z = -.09;
    main.add(label);

    const flecks = Array.from({ length: 12 }, (_, index) => {
      const confetti = new THREE.Mesh(new THREE.BoxGeometry(.055, .11, .022), index % 2 ? cream : gold);
      group.add(confetti);
      return confetti;
    });
    return {
      resize(width, height) { fitScene(group, camera, width, height, 1.48, 1.2); },
      update(time) {
        group.rotation.set(.35, .32 + Math.sin(time * .65) * .16, -.1);
        small.position.y = .48 + Math.sin(time * 1.35) * .09;
        main.position.y = -.48 + Math.sin(time * 1.1 + 1) * .07;
        flecks.forEach((fleck, index) => {
          const angle = index * 2.399 + time * .21;
          fleck.position.set(Math.cos(angle) * (1.1 + index % 3 * .12), Math.sin(angle) * .93, Math.sin(angle * 2) * .52);
          fleck.rotation.set(time + index, time * .65, angle);
        });
      },
      onTheme(next) { violet.color.copy(next.accent); },
    };
  },
};
