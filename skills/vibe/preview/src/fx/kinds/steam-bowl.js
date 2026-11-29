import { THREE, canvasTexture } from '../kit.js';
import { fitScene, lightScene } from '../scenery.js';

export default {
  options: { fov: 39, cameraZ: 5.25, stillTime: 1.4 },
  setup({ scene, camera }) {
    lightScene(scene);
    const group = new THREE.Group();
    const bowl = new THREE.Group();
    group.add(bowl);
    scene.add(group);

    const glaze = new THREE.MeshStandardMaterial({ color: 0xffefce, roughness: .26, metalness: .12 });
    const rim = new THREE.MeshStandardMaterial({ color: 0xd55338, roughness: .37 });
    const broth = new THREE.MeshStandardMaterial({ color: 0xc28140, roughness: .36, metalness: .13 });
    const noodle = new THREE.MeshStandardMaterial({ color: 0xffe8b9, roughness: .52 });
    const herbs = new THREE.MeshStandardMaterial({ color: 0x6eaa50, roughness: .64 });
    const beef = new THREE.MeshStandardMaterial({ color: 0xbc6c55, roughness: .65 });
    bowl.add(new THREE.Mesh(new THREE.LatheGeometry([
      new THREE.Vector2(0, -.69), new THREE.Vector2(.47, -.69), new THREE.Vector2(.52, -.64),
      new THREE.Vector2(.69, -.57), new THREE.Vector2(.87, -.37), new THREE.Vector2(1.01, -.04),
      new THREE.Vector2(1.06, .12), new THREE.Vector2(.99, .13), new THREE.Vector2(.9, -.15),
      new THREE.Vector2(.6, -.45), new THREE.Vector2(0, -.54),
    ], 72), glaze));
    const lip = new THREE.Mesh(new THREE.TorusGeometry(1.025, .033, 12, 72), rim);
    lip.rotation.x = Math.PI / 2;
    lip.position.y = .115;
    bowl.add(lip);
    const soup = new THREE.Mesh(new THREE.CylinderGeometry(.955, .955, .04, 64), broth);
    soup.position.y = -.015;
    bowl.add(soup);

    for (let i = 0; i < 10; i++) {
      const curve = new THREE.CatmullRomCurve3(Array.from({ length: 16 }, (_, j) => {
        const angle = i * .92 + j * .24;
        const radius = .09 + i * .052 + j * .012;
        return new THREE.Vector3(Math.cos(angle) * radius, .035 + .018 * Math.sin(j), Math.sin(angle) * radius);
      }));
      bowl.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, .019, 7, false), noodle));
    }
    for (let i = 0; i < 19; i++) {
      const angle = i * 2.399;
      const radius = .19 + (i * 13 % 17) * .039;
      const topping = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 7), i % 3 ? herbs : beef);
      topping.scale.set(i % 3 ? .11 : .18, .026, i % 3 ? .035 : .082);
      topping.position.set(Math.cos(angle) * radius, .055, Math.sin(angle) * radius);
      topping.rotation.y = angle;
      bowl.add(topping);
    }
    const wood = new THREE.MeshStandardMaterial({ color: 0x603324, roughness: .42 });
    for (let index = 0; index < 2; index++) {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(.039, .019, 2.4, 12), wood);
      stick.rotation.set(Math.PI / 2, -.37, -.14);
      stick.position.set(.44 + index * .15, .19, -.25);
      bowl.add(stick);
    }

    const vaporMap = canvasTexture(128, 128, (ctx, w, h) => {
      const glow = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      glow.addColorStop(0, 'rgba(255,241,212,.45)');
      glow.addColorStop(1, 'rgba(255,241,212,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
    });
    const steam = Array.from({ length: 13 }, () => {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: vaporMap, transparent: true, depthWrite: false }));
      sprite.position.z = -.1;
      group.add(sprite);
      return sprite;
    });
    return {
      resize(width, height) { fitScene(group, camera, width, height, 1.47, 1.38); },
      update(time) {
        bowl.position.y = -.36 + Math.sin(time * 1.25) * .04;
        bowl.rotation.set(.58, time * .11 + .17, -.12);
        steam.forEach((sprite, index) => {
          const phase = (time * .35 + index / steam.length) % 1;
          sprite.position.set(Math.sin(phase * 5 + index * .38) * (.13 + phase * .46), -.1 + phase * 1.28, -.15);
          sprite.scale.setScalar(.25 + phase * .67);
          sprite.material.opacity = Math.sin(phase * Math.PI) * .72;
        });
      },
    };
  },
};
