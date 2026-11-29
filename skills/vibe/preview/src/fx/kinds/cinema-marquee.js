import { THREE, canvasTexture } from '../kit.js';

function ticketShape(width, height, inset = 0) {
  const x = width / 2 - inset;
  const y = height / 2 - inset;
  const r = 0.18 - inset * 0.3;
  const notch = 0.28 - inset * 0.3;
  const shape = new THREE.Shape();
  shape.moveTo(-x + r, -y);
  shape.lineTo(x - r, -y);
  shape.quadraticCurveTo(x, -y, x, -y + r);
  shape.lineTo(x, -notch);
  shape.quadraticCurveTo(x - notch * 1.6, 0, x, notch);
  shape.lineTo(x, y - r);
  shape.quadraticCurveTo(x, y, x - r, y);
  shape.lineTo(-x + r, y);
  shape.quadraticCurveTo(-x, y, -x, y - r);
  shape.lineTo(-x, notch);
  shape.quadraticCurveTo(-x + notch * 1.6, 0, -x, -notch);
  shape.lineTo(-x, -y + r);
  shape.quadraticCurveTo(-x, -y, -x + r, -y);
  return shape;
}

export default {
  options: { cameraZ: 7.5, fov: 41, stillTime: 5.5 },
  setup({ scene, config, pointer }) {
    const width = 3.9;
    const height = 2.18;
    const card = new THREE.Group();
    scene.add(card);
    const shape = ticketShape(width, height);

    const body = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, {
      depth: 0.12, bevelEnabled: true, bevelThickness: 0.028, bevelSize: 0.027, bevelSegments: 2,
    }), new THREE.MeshStandardMaterial({ color: 0xb66e39, metalness: 0.5, roughness: 0.35 }));
    card.add(body);

    const faceGeometry = new THREE.ShapeGeometry(shape);
    const position = faceGeometry.getAttribute('position');
    const uv = faceGeometry.getAttribute('uv');
    for (let index = 0; index < position.count; index++) {
      uv.setXY(index, position.getX(index) / width + 0.5, position.getY(index) / height + 0.5);
    }

    const face = canvasTexture(960, 540, (ctx, w, h) => {
      const paper = ctx.createLinearGradient(0, 0, w, h);
      paper.addColorStop(0, '#f3d8a1');
      paper.addColorStop(0.54, '#f6c879');
      paper.addColorStop(1, '#c98649');
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, w, h);
      for (let index = 0; index < 8500; index++) {
        const px = ((index * 1597) % 9601) / 9601 * w;
        const py = ((index * 947) % 7919) / 7919 * h;
        ctx.fillStyle = index % 3 ? 'rgba(91,36,15,.12)' : 'rgba(255,248,190,.5)';
        ctx.fillRect(px, py, index % 3 + 1, 1);
      }

      ctx.strokeStyle = '#8a3a27';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(51, 42, 854, 455, 29);
      ctx.stroke();
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(63, 54, 830, 431, 22);
      ctx.stroke();

      ctx.setLineDash([5, 13]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(735, 67);
      ctx.lineTo(735, 472);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#55211b';
      ctx.font = '700 28px Arial';
      ctx.fillText('PHIẾU VÀO RẠP', 106, 171);
      ctx.font = '700 94px Georgia';
      ctx.fillText(config.brand ?? 'Rạp Hừng', 100, 279, 579);
      ctx.fillRect(109, 320, 550, 2);
      ctx.font = '30px Georgia';
      ctx.fillText('Buổi chiếu tối', 109, 379);

      for (let index = 0; index < 23; index++) {
        ctx.fillRect(774 + index * 4.35, 117, index % 5 === 0 ? 2.7 : 1.35, 247);
      }
      ctx.font = '700 24px Arial';
      ctx.fillText('VÉ MẪU', 773, 419, 95);
    });
    const print = new THREE.Mesh(faceGeometry, new THREE.MeshBasicMaterial({ map: face }));
    print.position.z = 0.153;
    card.add(print);

    const outline = ticketShape(width + 0.63, height + 0.65).getPoints(16);
    const track = new THREE.BufferGeometry().setFromPoints(outline.map(point => new THREE.Vector3(point.x, point.y, -0.34)));
    const trim = new THREE.LineLoop(track, new THREE.LineBasicMaterial({ color: 0xffaf65, transparent: true, opacity: 0.44 }));
    card.add(trim);
    const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.033, 9, 7), new THREE.MeshBasicMaterial({ color: 0xffffff }), 54);
    const trimPoints = ticketShape(width + 0.63, height + 0.65).getSpacedPoints(bulbs.count);
    const matrix = new THREE.Matrix4();
    const lights = [0xffc67e, 0xa94b30, 0xff9b52].map(color => new THREE.Color(color));
    const color = new THREE.Color();
    function animateLights(time) {
      for (let index = 0; index < bulbs.count; index++) {
        const point = trimPoints[index];
        const pulse = (Math.cos(index * 0.57 - time * 2) + 1) * 0.5;
        matrix.makeScale(0.72 + pulse * 0.42, 0.72 + pulse * 0.42, 0.86);
        matrix.setPosition(point.x, point.y, -0.29);
        bulbs.setMatrixAt(index, matrix);
        bulbs.setColorAt(index, color.copy(lights[index % 3]).lerp(lights[0], pulse));
      }
      bulbs.instanceMatrix.needsUpdate = true;
      bulbs.instanceColor.needsUpdate = true;
    }
    card.add(bulbs);

    scene.add(new THREE.AmbientLight(0xffc698, 1.75));
    const fill = new THREE.DirectionalLight(0xffe9bd, 2);
    fill.position.set(2, 3, 4);
    scene.add(fill);

    let centerX = 2;
    let centerY = 0;
    return {
      resize(width, height) {
        const aspect = width / height;
        const narrow = width < 730;
        centerX = narrow ? Math.min(0.17, aspect * 0.2) : aspect * 1.43;
        centerY = narrow ? 1.05 : 0.1;
        card.scale.setScalar(narrow ? Math.min(0.65, aspect * 0.64) : 0.89);
      },
      update(time) {
        card.position.set(centerX, centerY + Math.sin(time * 0.53) * 0.12, 0);
        card.rotation.set(-0.14 + Math.sin(time * 0.4) * 0.05 + pointer.y * 0.08, -0.29 + Math.cos(time * 0.39) * 0.13 + pointer.x * 0.1, -0.14 + Math.sin(time * 0.31) * 0.05);
        animateLights(time);
      },
    };
  },
};
