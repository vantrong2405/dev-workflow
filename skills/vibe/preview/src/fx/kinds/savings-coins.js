import { THREE, canvasTexture } from '../kit.js';

export default {
  options: { fov: 36, cameraZ: 5.5, stillTime: 1.7 },
  setup({ scene }) {
    const coins = new THREE.Group();
    scene.add(coins);
    const gold = new THREE.MeshStandardMaterial({ color: '#ffdb8e', roughness: .38, metalness: .29 });
    const darkGold = new THREE.MeshStandardMaterial({ color: '#bd7d36', roughness: .44, metalness: .37 });
    const disc = new THREE.CylinderGeometry(.72, .72, .13, 48);
    const stamp = canvasTexture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#d99b48';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#8f5925'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(128, 128, 105, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#765025'; ctx.textAlign = 'center';
      ctx.font = 'bold 105px Georgia'; ctx.fillText('₫', 128, 164);
      ctx.font = 'bold 17px sans-serif'; ctx.fillText('TIẾT KIỆM', 128, 65);
    });
    const rim = new THREE.TorusGeometry(.624, .023, 8, 58);

    function coin() {
      const item = new THREE.Group();
      const edge = new THREE.Mesh(disc, [darkGold, gold, gold]);
      item.add(edge);
      const ring = new THREE.Mesh(rim, darkGold);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = .073;
      item.add(ring);
      const face = new THREE.Mesh(new THREE.CircleGeometry(.59, 64), new THREE.MeshStandardMaterial({ map: stamp, metalness: .35, roughness: .44 }));
      face.rotation.x = -Math.PI / 2;
      face.position.y = .079;
      item.add(face);
      return item;
    }

    for (let layer = 0; layer < 4; layer++) {
      const item = coin();
      item.position.set(.29, -.67 + layer * .145, 0);
      coins.add(item);
    }
    const floating = coin();
    floating.position.set(-.24, .36, .25);
    coins.add(floating);
    const rimLight = new THREE.DirectionalLight('#fff2c8', 3);
    rimLight.position.set(-2, 4, 2);
    scene.add(rimLight, new THREE.HemisphereLight('#fff7da', '#66531d', 2));

    return {
      resize(w, h) { coins.scale.setScalar(Math.min(.93, w / h * 1.3)); },
      update(t, _dt, { pointer }) {
        coins.rotation.x = .48;
        coins.rotation.y = -.25 + pointer.x * .035;
        floating.rotation.set(.95, -.1, 0);
        floating.position.y = .39 + Math.sin(t * .65) * .035;
      },
    };
  },
};
