import { THREE, canvasTexture } from '../kit.js';

// A pair of dimensional conversation bubbles, drawn locally for offline export.
export default {
  options: { fov: 36, cameraZ: 6, stillTime: 1 },
  setup({ scene, camera }) {
    const group = new THREE.Group();
    scene.add(group);
    const bubble = (color, textColor, label, x, y, scale) => {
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
      const texture = canvasTexture(512, 192, (ctx, width, height) => {
        ctx.fillStyle = textColor;
        ctx.font = '800 116px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, width / 2, height / 2, width - 52);
      });
      const lettering = new THREE.Mesh(
        new THREE.PlaneGeometry(1.65, .62),
        new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }),
      );
      lettering.position.z = .202;
      mesh.add(lettering);
      return mesh;
    };
    const hello = bubble('#8254de', '#fff8ed', 'Hello!', -.46, .45, 1.26);
    const hi = bubble('#ffc061', '#382552', 'Hi!', .81, -.52, .96);
    scene.add(new THREE.HemisphereLight('#fffaf2', '#8f80b1', 2.2));
    const light = new THREE.DirectionalLight('#ffffff', 2.3);
    light.position.set(-3, 4, 5);
    scene.add(light);
    return {
      resize(width, height) {
        const visibleHeight = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
        const visibleWidth = visibleHeight * width / height;
        group.scale.setScalar(Math.min(visibleWidth / 3.6, visibleHeight / 2.5, 1.35));
      },
      update(time, _delta, { pointer, reduced }) {
        const phase = reduced ? 0 : time * 1.5;
        group.rotation.set(.07 + pointer.y * .09, -.13 + pointer.x * .16, 0);
        hello.position.y = .45 + Math.sin(phase) * .12;
        hi.position.y = -.52 + Math.sin(phase + 1.8) * .11;
        hello.rotation.set(.05, -.19 + Math.sin(phase) * .11, -.10);
        hi.rotation.set(-.07, .24 + Math.sin(phase + 1) * .12, .12);
      },
    };
  },
};
