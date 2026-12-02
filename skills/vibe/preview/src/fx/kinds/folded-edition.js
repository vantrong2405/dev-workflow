import { THREE, canvasTexture, clamp } from '../kit.js';

function paperFront() {
  return canvasTexture(840, 1000, (g, w, h) => {
    g.fillStyle = '#f2e7ce'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#241f20';
    g.font = '700 35px Georgia'; g.fillText('ẤN BẢN CUỐI TUẦN', 48, 76);
    g.font = '700 102px Georgia'; g.fillText('Mạch Phố', 45, 187);
    g.fillRect(48, 220, w - 96, 4); g.fillRect(48, 232, w - 96, 2);
    g.font = '700 52px Georgia'; g.fillText('Thành phố', 48, 304); g.fillText('gần hơn', 48, 362);
    const wash = g.createLinearGradient(48, 390, w - 48, 710);
    wash.addColorStop(0, '#7b3637'); wash.addColorStop(.8, '#c89c7b'); wash.addColorStop(1, '#f2d198');
    g.fillStyle = wash; g.fillRect(48, 397, w - 96, 302);
    g.fillStyle = '#efbd83'; g.beginPath(); g.arc(576, 500, 53, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 21; i++) {
      const x = 57 + i * 34;
      const y = 682 - ((i * 27 + i * i * 3) % 129);
      g.fillStyle = ['#4c2936', '#70424a', '#9e5b57'][i % 3]; g.fillRect(x, y, 27, 699 - y);
      g.fillStyle = '#fbcc9c';
      for (let row = y + 9; row < 690; row += 14) g.fillRect(x + 8, row, 4, 5);
    }
    g.fillStyle = '#64544c';
    for (let col = 0; col < 3; col++) {
      for (let row = 0; row < 13; row++) g.fillRect(48 + col * 255, 736 + row * 16, 181 + (row * (12 + col) % 53), 4);
    }
  });
}

export default {
  options: { fov: 39, cameraZ: 6.7, stillTime: 1.85 },
  setup({ scene, config }) {
    const edition = new THREE.Group();
    const folded = new THREE.Group();
    edition.add(folded);
    scene.add(edition);
    const sheet = new THREE.PlaneGeometry(2.53, 3.02, 42, 28);
    const attr = sheet.getAttribute('position');
    const base = Float32Array.from(attr.array);
    const front = new THREE.MeshStandardMaterial({ map: paperFront(), side: THREE.DoubleSide, roughness: .94 });
    folded.add(new THREE.Mesh(sheet, front));
    for (let i = 0; i < 3; i++) {
      const paper = new THREE.Mesh(sheet, new THREE.MeshStandardMaterial({ color: i % 2 ? '#e0cda8' : '#ae8f74', side: THREE.DoubleSide, roughness: 1 }));
      paper.position.set(.048 + i * .06, -.048 - i * .024, -.07 - i * .046);
      paper.rotation.z = -.047 - i * .055;
      folded.add(paper);
    }
    const rail = new THREE.Mesh(
      new THREE.RingGeometry(1.95, 1.965, 100, 1, .1, 5.75),
      new THREE.MeshBasicMaterial({ color: '#f0b5a0', side: THREE.DoubleSide, transparent: true, opacity: .38 }),
    );
    rail.rotation.set(.25, -.5, .27);
    rail.position.z = -.42;
    edition.add(rail);
    scene.add(new THREE.HemisphereLight('#f8efdf', '#8d6258', 2));
    const key = new THREE.DirectionalLight('#fff0da', 2);
    key.position.set(-2, 4, 6);
    scene.add(key);

    return {
      resize(w, h) {
        if (config.centered) {
          edition.position.set(0, 0, 0);
          edition.scale.setScalar(Math.min(.92, w / h * .87));
          return;
        }
        const wide = w > 720;
        edition.position.set(wide ? clamp(w / h, 1.3, 2.8) * .91 : 0, wide ? .08 : .9, 0);
        edition.scale.setScalar(wide ? 1 : Math.min(.65, w / h * .78));
      },
      update(t, _dt, { pointer }) {
        for (let i = 0; i < attr.count; i++) {
          const x = base[i * 3], y = base[i * 3 + 1];
          attr.setZ(i, -Math.abs(x) * .25 + .09 * Math.sin(y * 2 + t * 1.4) * x * x);
        }
        attr.needsUpdate = true;
        sheet.computeVertexNormals();
        folded.rotation.set(.18 + pointer.y * .13, -.47 + Math.sin(t * .65) * .17 + pointer.x * .15, .15);
        folded.position.y = Math.sin(t * .71) * .1;
      },
    };
  },
};
