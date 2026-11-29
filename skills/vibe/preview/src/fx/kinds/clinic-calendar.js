// A desk calendar with the booked day circled, a floating medical cross and a time chip: slot picking, booked visits, empty schedules.
// config: { year: 2026, month: 12, day: 7, time: "08:30" } (omit `day` for an empty calendar).
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { THREE, canvasTexture } from '../kit.js';
import { css, label, sparkles, studio } from '../ui-common.js';

const WEEK = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function pageFace(theme, { year, month, day }) {
  return canvasTexture(720, 660, (g, w, h) => {
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, w, h);
    g.fillStyle = css(theme.accent);
    g.fillRect(0, 0, w, 150);
    g.fillStyle = '#ffffff';
    g.font = '800 58px system-ui, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(`THÁNG ${month} · ${year}`, w / 2, 88);
    const first = (new Date(year, month - 1, 1).getDay() + 6) % 7;
    const count = new Date(year, month, 0).getDate();
    const cellW = (w - 60) / 7;
    const top = 210;
    const cellH = 72;
    g.font = '700 30px system-ui, sans-serif';
    WEEK.forEach((name, i) => { g.fillStyle = i === 6 ? css(theme.accent) : '#94a3b8'; g.fillText(name, 30 + cellW * (i + .5), top - 22); });
    g.font = '600 34px system-ui, sans-serif';
    for (let d = 1; d <= count; d++) {
      const slot = first + d - 1;
      const x = 30 + cellW * (slot % 7 + .5);
      const y = top + 34 + cellH * Math.floor(slot / 7);
      if (d === day) {
        g.fillStyle = css(theme.accent);
        g.beginPath(); g.arc(x, y, 31, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#ffffff';
      } else g.fillStyle = slot % 7 === 6 ? css(theme.accent) : '#334155';
      g.fillText(String(d), x, y + 2);
    }
  });
}

export default {
  options: { fov: 32, cameraZ: 7, stillTime: 1.4 },
  setup({ scene, camera, theme, config }) {
    studio(scene, theme);
    camera.position.set(0, .9, 7);
    camera.lookAt(0, .05, 0);
    const opts = { year: Number(config.year ?? 2026), month: Number(config.month ?? 12), day: config.day == null ? null : Number(config.day) };
    const rig = new THREE.Group();
    scene.add(rig);

    const calendar = new THREE.Group();
    calendar.rotation.set(-.16, -.34, .02);
    rig.add(calendar);
    const board = new THREE.Mesh(new RoundedBoxGeometry(2.62, 2.5, .1, 3, .05), new THREE.MeshStandardMaterial({ color: theme.accent.clone().multiplyScalar(.55), roughness: .5 }));
    board.position.set(.05, -.05, -.1);
    calendar.add(board);
    const paper = new THREE.MeshStandardMaterial({ color: '#f4f6fa', roughness: .8 });
    const face = new THREE.MeshStandardMaterial({ map: pageFace(theme, opts), roughness: .7 });
    // Two loose sheets under the top page give the block its thickness.
    [-.035, -.07].forEach((z, i) => {
      const sheet = new THREE.Mesh(new RoundedBoxGeometry(2.4, 2.2, .02, 2, .01), paper);
      sheet.position.set(.02 * (i + 1), -.02 * (i + 1), z);
      calendar.add(sheet);
    });
    const page = new THREE.Mesh(new RoundedBoxGeometry(2.4, 2.2, .03, 2, .012), [paper, paper, paper, paper, face, paper]);
    calendar.add(page);
    const metal = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: .85, roughness: .25 });
    [-.6, .6].forEach(x => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(.16, .028, 10, 28, Math.PI * 1.4), metal);
      ring.position.set(x, 1.1, .02);
      ring.rotation.set(0, Math.PI / 2, -Math.PI * .2);
      calendar.add(ring);
    });

    // Medical cross badge.
    const badge = new THREE.Group();
    badge.position.set(1.45, 1.15, .6);
    rig.add(badge);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(.46, .46, .16, 48), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .35 }));
    disc.rotation.x = Math.PI / 2;
    badge.add(disc);
    const red = new THREE.MeshStandardMaterial({ color: theme.accent.clone(), roughness: .3 });
    [[.42, .14], [.14, .42]].forEach(([w, h]) => { const bar = new THREE.Mesh(new RoundedBoxGeometry(w, h, .14, 2, .03), red); bar.position.z = .1; badge.add(bar); });

    let chip = null;
    if (config.time) {
      chip = new THREE.Group();
      const pill = new THREE.Mesh(new RoundedBoxGeometry(1.05, .38, .1, 3, .17), new THREE.MeshStandardMaterial({ color: theme.accentInk.clone(), roughness: .4 }));
      chip.add(pill);
      const text = label(String(config.time), { size: .24, color: '#ffffff', weight: 750 });
      text.position.z = .08;
      chip.add(text);
      chip.position.set(-1.35, -1.05, .7);
      rig.add(chip);
    }
    const glints = sparkles(16, 2.1, theme.accent.clone());
    rig.add(glints);

    return {
      update(t, _dt, { pointer }) {
        rig.rotation.y = Math.sin(t * .45) * .12 + pointer.x * .2;
        rig.rotation.x = pointer.y * -.08;
        calendar.position.y = Math.sin(t * 1.1) * .05;
        badge.position.y = 1.15 + Math.sin(t * 1.5 + 1) * .09;
        badge.rotation.y = Math.sin(t * .8) * .5;
        if (chip) chip.position.y = -1.05 + Math.sin(t * 1.3 + 2) * .07;
        glints.rotation.y = t * .2;
      },
      resize(w, h) { rig.scale.setScalar(Math.min(1, (w / h) / 1.45)); },
      onTheme(next) { red.color.copy(next.accent); },
    };
  },
};
