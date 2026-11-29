// 3D donut chart. config: { values: [42, 28, 18, 12], center: '128 tr', caption: 'Tổng' }
import { THREE } from '../kit.js';
import { css, ease, label, studio } from '../ui-common.js';

function segment(start, end, inner, outer, depth) {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outer, start, end, false);
  shape.absarc(0, 0, inner, end, start, true);
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.035, bevelSegments: 4, curveSegments: 48 });
}

export default {
  options: { fov: 34, cameraZ: 6, stillTime: 2.6 },
  setup({ scene, camera, config, theme }) {
    const values = (config.values ?? [40, 25, 20, 15]).map(Number);
    const total = values.reduce((a, b) => a + b, 0) || 1;
    studio(scene, theme);
    camera.position.set(0, 3.2, 5.2);
    camera.lookAt(0, 0, 0);
    const donut = new THREE.Group();
    donut.rotation.x = -Math.PI / 2;
    scene.add(donut);
    // Same order as the fx-panel legend dots: --chart-1 .. --chart-5.
    const colors = theme.chart;
    let angle = Math.PI / 2;
    const parts = values.map((value, i) => {
      const sweep = (value / total) * Math.PI * 2;
      const depth = 0.32 + (i === 0 ? 0.22 : 0.08 * ((values.length - i) % 3));
      const mesh = new THREE.Mesh(segment(angle + 0.025, angle + sweep - 0.025, 0.95, 1.75, depth), new THREE.MeshStandardMaterial({ color: colors[i % colors.length].clone(), roughness: 0.32, metalness: 0.06 }));
      const mid = angle + sweep / 2;
      mesh.userData = { dir: new THREE.Vector3(Math.cos(mid), Math.sin(mid), 0), delay: i * 0.12 };
      angle += sweep;
      donut.add(mesh);
      return mesh;
    });
    if (config.center) {
      const big = label(config.center, { size: 0.42, color: css(theme.ink), weight: 800, onTop: true });
      big.position.set(0, 0.62, 0);
      scene.add(big);
      if (config.caption) { const small = label(config.caption, { size: 0.22, color: css(theme.muted), onTop: true }); small.position.set(0, 0.24, 0); scene.add(small); }
    }
    return {
      update(t, dt, ctx) {
        parts.forEach((mesh, i) => {
          const grow = ease((t - mesh.userData.delay) / 1.1);
          mesh.scale.setScalar(0.6 + grow * 0.4);
          mesh.position.copy(mesh.userData.dir).multiplyScalar(i === 0 ? 0.14 * grow : 0);
        });
        donut.rotation.z = t * 0.12 + ctx.pointer.x * 0.3;
        donut.rotation.x = -Math.PI / 2 + 0.1 + ctx.pointer.y * 0.08;
      },
      resize(w, h) { donut.scale.setScalar(Math.min(1, (w / h) / 1.2)); },
    };
  },
};
