// Streaming: a film reel turning while a strip of frames unspools across the card. Centered, so it suits fx-panel cards
// and block effects on detail and player pages. config: { frames?: number (4-10) }
import { THREE, canvasTexture } from '../kit.js';
import { fitScene } from '../scenery.js';
import { css, sparkles, studio } from '../ui-common.js';

export default {
  options: { fov: 34, cameraZ: 7, stillTime: 2.2 },
  setup({ scene, camera, config, theme }) {
    studio(scene, theme);
    const rig = new THREE.Group();
    rig.rotation.set(0.18, -0.38, 0.04);
    scene.add(rig);

    // Reel: a disc with six windows, extruded with a soft bevel.
    const plate = new THREE.Shape();
    plate.absarc(0, 0, 1.05, 0, Math.PI * 2, false);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const hole = new THREE.Path();
      hole.absarc(Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0.22, 0, Math.PI * 2, true);
      plate.holes.push(hole);
    }
    const hubHole = new THREE.Path();
    hubHole.absarc(0, 0, 0.12, 0, Math.PI * 2, true);
    plate.holes.push(hubHole);
    const metal = new THREE.MeshStandardMaterial({ color: theme.muted.clone().lerp(theme.panel, 0.35), roughness: 0.28, metalness: 0.75 });
    const reel = new THREE.Group();
    reel.position.set(-0.75, 0.25, 0);
    rig.add(reel);
    const front = new THREE.Mesh(new THREE.ExtrudeGeometry(plate, { depth: 0.05, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 2, curveSegments: 40 }), metal);
    front.position.z = 0.2;
    const back = front.clone();
    back.position.z = -0.25;
    reel.add(front, back);
    // Wound film between the plates, and the accent hub.
    const wound = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.4, 64), new THREE.MeshStandardMaterial({ color: theme.ink.clone().lerp(theme.canvas, theme.dark ? 0.82 : 0.15), roughness: 0.5 }));
    wound.rotation.x = Math.PI / 2;
    reel.add(wound);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.62, 32), new THREE.MeshStandardMaterial({ color: theme.accent.clone(), roughness: 0.25, metalness: 0.4 }));
    hub.rotation.x = Math.PI / 2;
    reel.add(hub);

    // Unspooling strip: a ribbon along a curve with a film texture (sprocket holes, tinted frames).
    const frames = Math.max(4, Math.min(10, Number(config.frames) || 7));
    const tints = [theme.accent, ...theme.chart].map(c => css(c));
    const film = canvasTexture(frames * 160, 128, (g, w, h) => {
      g.fillStyle = '#111316';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < frames; i++) {
        const x = i * 160;
        const grad = g.createLinearGradient(x, 24, x + 140, 104);
        grad.addColorStop(0, tints[i % tints.length]);
        grad.addColorStop(1, tints[(i + 2) % tints.length]);
        g.fillStyle = grad;
        g.globalAlpha = 0.85;
        g.fillRect(x + 12, 24, 136, 80);
        g.globalAlpha = 0.35;
        g.fillStyle = '#ffffff';
        g.beginPath(); g.arc(x + 58, 52, 14, 0, Math.PI * 2); g.fill();
        g.globalAlpha = 1;
        g.fillStyle = '#e9edf2';
        for (let k = 0; k < 5; k++) { g.fillRect(x + 8 + k * 31, 6, 16, 10); g.fillRect(x + 8 + k * 31, 112, 16, 10); }
      }
    });
    film.wrapS = THREE.RepeatWrapping;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.75, -0.57, 0), new THREE.Vector3(0.2, -0.75, 0.25), new THREE.Vector3(1.05, -0.35, 0.1),
      new THREE.Vector3(1.55, 0.35, -0.25), new THREE.Vector3(1.25, 0.95, -0.5), new THREE.Vector3(0.75, 1.1, -0.35),
    ]);
    const segments = 120;
    const width = 0.42;
    const positions = [];
    const uvs = [];
    const index = [];
    const up = new THREE.Vector3(0, 0, 1);
    const side = new THREE.Vector3();
    for (let i = 0; i <= segments; i++) {
      const u = i / segments;
      const p = curve.getPointAt(u);
      const tangent = curve.getTangentAt(u);
      side.crossVectors(tangent, up).normalize().multiplyScalar(width / 2);
      const twist = Math.sin(u * Math.PI) * 0.35;
      side.applyAxisAngle(tangent, twist);
      positions.push(p.x - side.x, p.y - side.y, p.z - side.z, p.x + side.x, p.y + side.y, p.z + side.z);
      uvs.push(u * (curve.getLength() / (width * 1.25)) / frames, 0, u * (curve.getLength() / (width * 1.25)) / frames, 1);
      if (i < segments) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const ribbon = new THREE.BufferGeometry();
    ribbon.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    ribbon.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    ribbon.setIndex(index);
    ribbon.computeVertexNormals();
    const strip = new THREE.Mesh(ribbon, new THREE.MeshStandardMaterial({ map: film, side: THREE.DoubleSide, roughness: 0.45, metalness: 0.05 }));
    rig.add(strip);

    const glints = sparkles(18, 2, theme.accentSoft.clone());
    rig.add(glints);

    return {
      update(t, dt, ctx) {
        reel.rotation.z = -t * 0.7;
        film.offset.x = -t * 0.12;
        rig.rotation.y = -0.38 + Math.sin(t * 0.45) * 0.12 + ctx.pointer.x * 0.2;
        rig.position.y = Math.sin(t * 0.9) * 0.05;
        glints.rotation.y = t * 0.15;
      },
      resize(w, h) { fitScene(rig, camera, w, h, 2.5, 1.85); },
    };
  },
};
