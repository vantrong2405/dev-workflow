import { THREE, canvasTexture, clamp } from '../kit.js';

function cardFace(theme) {
  return canvasTexture(960, 600, (g, w, h) => {
    const foil = g.createLinearGradient(0, 0, w, h);
    foil.addColorStop(0, '#071b31');
    foil.addColorStop(.53, theme.accent.getStyle());
    foil.addColorStop(1, '#0a2735');
    g.fillStyle = foil;
    g.fillRect(0, 0, w, h);
    g.lineWidth = 2;
    for (let i = 0; i < 19; i++) {
      g.strokeStyle = i % 3 === 0 ? 'rgba(222,252,255,.44)' : 'rgba(222,252,255,.17)';
      g.beginPath();
      g.moveTo(w * .41 + i * 10, h);
      g.bezierCurveTo(w * .46, h * .44, w * .87, h * .28, w * .68 + i * 19, 0);
      g.stroke();
    }
    g.fillStyle = '#f0fdff';
    g.font = '700 49px system-ui';
    g.fillText('HẢI ĐĂNG', 65, 109);
    g.font = '500 24px system-ui';
    g.fillText('THẺ GHI NỢ', 67, 150);
    g.font = '500 36px monospace';
    g.fillText('••••  ••••  ••••  0864', 66, 445);
    g.font = '600 25px system-ui';
    g.fillText('DEBIT', 799, 526);
    g.fillStyle = '#c7b57c';
    g.beginPath(); g.roundRect(69, 225, 103, 74, 13); g.fill();
    g.strokeStyle = '#615638';
    g.lineWidth = 2.5;
    for (const y of [250, 273]) {
      g.beginPath(); g.moveTo(69, y); g.lineTo(172, y); g.stroke();
    }
    g.strokeRect(108, 238, 26, 47);
  });
}

export default {
  options: { fov: 36, cameraZ: 6.6, stillTime: 2 },
  setup({ scene, theme, config }) {
    const stack = new THREE.Group();
    const card = new THREE.Group();
    stack.add(card);
    scene.add(stack);
    const shape = new THREE.Shape();
    const x = 1.65, y = 1.04, r = .13;
    shape.moveTo(-x + r, -y);
    shape.lineTo(x - r, -y);
    shape.quadraticCurveTo(x, -y, x, -y + r);
    shape.lineTo(x, y - r);
    shape.quadraticCurveTo(x, y, x - r, y);
    shape.lineTo(-x + r, y);
    shape.quadraticCurveTo(-x, y, -x, y - r);
    shape.lineTo(-x, -y + r);
    shape.quadraticCurveTo(-x, -y, -x + r, -y);
    const geometry = new THREE.ShapeGeometry(shape, 16);
    const points = geometry.getAttribute('position');
    const uv = geometry.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (points.getX(i) + x) / (x * 2), (points.getY(i) + y) / (y * 2));
    const face = new THREE.MeshBasicMaterial({ map: cardFace(theme), side: THREE.DoubleSide });
    const edges = new THREE.MeshStandardMaterial({ color: '#a9e6f5', metalness: .35, roughness: .24 });
    card.add(new THREE.Mesh(geometry, face));
    const body = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: .055, bevelEnabled: false, curveSegments: 16 }), edges);
    body.position.z = -.062;
    card.add(body);
    const back = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: '#5883a7', side: THREE.DoubleSide, transparent: true, opacity: .32 }));
    back.position.set(.28, -.34, -.26);
    back.rotation.z = -.21;
    stack.add(back);
    const sweep = new THREE.Mesh(new THREE.TorusGeometry(2.18, .012, 6, 96, 5.3), new THREE.MeshBasicMaterial({ color: '#bceefa', transparent: true, opacity: .37 }));
    sweep.rotation.set(.65, -.4, 1.4);
    sweep.position.z = -.4;
    stack.add(sweep);
    scene.add(new THREE.HemisphereLight('#e4fafd', '#42588c', 2.2));

    return {
      resize(w, h) {
        // config.centered: card centered and filling a small card scene (fx-panel), not offset beside hero copy.
        if (config.centered) { stack.position.set(0, -.05, 0); stack.scale.setScalar(.88 * Math.min(1, w / h / 1.6)); return; }
        const wide = w > 720;
        stack.position.set(wide ? clamp(w / h, 1.3, 2.8) * .94 : 0, wide ? .12 : .88, 0);
        stack.scale.setScalar(wide ? 1 : Math.min(.7, w / h * .83));
      },
      update(t, _dt, { pointer }) {
        card.rotation.set(.12 + Math.cos(t * .7) * .13 - pointer.y * .12, -.24 + Math.sin(t * .8) * .2 + pointer.x * .15, -.15);
        card.position.y = Math.sin(t * .85) * .16;
        sweep.rotation.z = 1.4 + t * .12;
      },
      onTheme(next) {
        face.map.dispose();
        face.map = cardFace(next);
      },
    };
  },
};
