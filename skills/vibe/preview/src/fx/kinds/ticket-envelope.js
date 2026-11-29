import { THREE, canvasTexture } from '../kit.js';

function envelope() {
  return canvasTexture(480, 323, (g, w, h) => {
    g.fillStyle = '#1b5951';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#42796c';
    g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, h * .65); g.lineTo(w, 0); g.fill();
    g.strokeStyle = '#c2f6e2'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(8, 15); g.lineTo(w / 2, h * .65); g.lineTo(w - 8, 15); g.stroke();
    g.beginPath(); g.moveTo(0, h); g.lineTo(w * .36, h * .49); g.moveTo(w, h); g.lineTo(w * .64, h * .49); g.stroke();
    g.fillStyle = '#f6d184';
    g.beginPath(); g.arc(w / 2, h * .65, 24, 0, Math.PI * 2); g.fill();
  });
}

export default {
  options: { fov: 35, cameraZ: 5.1, stillTime: 1.7 },
  setup({ scene }) {
    const mail = new THREE.Group();
    scene.add(mail);
    const front = new THREE.MeshBasicMaterial({ map: envelope() });
    const edge = new THREE.MeshStandardMaterial({ color: '#264e46', roughness: .65 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.84, 1.22, .14), [edge, edge, edge, edge, front, edge]);
    base.rotation.z = -.14;
    mail.add(base);
    const letter = new THREE.Group();
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(1.48, 1.05, .05), new THREE.MeshStandardMaterial({ color: '#f0eddb', roughness: .86 }));
    letter.add(sheet);
    const ink = new THREE.MeshBasicMaterial({ color: '#5e8173' });
    for (let index = 0; index < 3; index++) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(1.02 - index * .16, .027, .005), ink);
      line.position.set(-index * .07, .23 - index * .12, .029);
      letter.add(line);
    }
    letter.position.set(-.03, .37, -.08);
    letter.rotation.z = .1;
    mail.add(letter);
    scene.add(new THREE.HemisphereLight('#fcfff0', '#476154', 2.15));

    return {
      resize(w, h) { mail.scale.setScalar(Math.min(1.22, w / h * 1.22)); },
      update(t, _dt, { pointer }) {
        mail.rotation.set(.18 + pointer.y * .09, -.32 + Math.sin(t * .85) * .28, -.12);
        letter.position.y = .37 + Math.sin(t * 1.3) * .12;
      },
    };
  },
};
