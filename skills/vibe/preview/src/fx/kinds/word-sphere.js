import { THREE, canvasTexture, clamp } from '../kit.js';

const vocabulary = [
  { word: 'hello', detail: 'xin chào', x: -1.22, y: .52, z: .68 },
  { word: 'please', detail: 'làm ơn', x: 1.16, y: .69, z: .48 },
  { word: 'coffee', detail: 'cà phê', x: 1.13, y: -.57, z: .82 },
  { word: 'thank you', detail: 'cảm ơn', x: -.95, y: -.79, z: .71 },
];

function wordTexture(word, detail, accent) {
  return canvasTexture(512, 238, (ctx, width, height) => {
    ctx.beginPath();
    ctx.roundRect(10, 12, width - 20, height - 24, 42);
    ctx.fillStyle = '#fbf8ff';
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#292047';
    ctx.font = '750 76px system-ui, sans-serif';
    ctx.fillText(word, 43, 91, 382);
    ctx.fillStyle = '#625677';
    ctx.font = '500 46px system-ui, sans-serif';
    ctx.fillText(detail, 45, 165, 382);
    ctx.beginPath();
    ctx.arc(width - 46, 48, 10, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();
  });
}

export default {
  options: { fov: 39, cameraZ: 5.5, stillTime: 1.4 },
  setup({ scene, camera, config, theme }) {
    const group = new THREE.Group();
    const orb = new THREE.Group();
    group.add(orb);
    scene.add(group);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x57417b, 2));
    const key = new THREE.DirectionalLight(0xffffff, 2.5);
    key.position.set(-3, 5, 4);
    scene.add(key);

    const orbMaterial = new THREE.MeshStandardMaterial({ color: theme.accent, roughness: .32, metalness: .28 });
    orb.add(new THREE.Mesh(new THREE.SphereGeometry(.88, 48, 32), orbMaterial));
    const wireMaterial = new THREE.LineBasicMaterial({ color: theme.accentSoft, transparent: true, opacity: .45 });
    for (let i = 0; i < 8; i++) {
      const ring = new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(new THREE.EllipseCurve(0, 0, .886, .886).getPoints(80)),
        wireMaterial,
      );
      ring.rotation.y = i * Math.PI / 8;
      orb.add(ring);
    }
    for (const y of [-.59, -.31, 0, .31, .59]) {
      const radius = Math.sqrt(.886 ** 2 - y ** 2);
      const ring = new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(new THREE.EllipseCurve(0, 0, radius, radius).getPoints(80)),
        wireMaterial,
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = y;
      orb.add(ring);
    }

    const orbitMaterial = new THREE.MeshBasicMaterial({ color: theme.accent, transparent: true, opacity: .68 });
    const orbits = [
      { radius: 1.23, x: 1.03, y: -.46, z: -.34 },
      { radius: 1.41, x: .88, y: .36, z: .48 },
    ].map(({ radius, x, y, z }) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, .009, 8, 100), orbitMaterial);
      ring.rotation.set(x, y, z);
      group.add(ring);
      return { ring, radius };
    });
    const satelliteMaterial = new THREE.MeshStandardMaterial({ color: theme.chart[3], roughness: .38, metalness: .15 });
    const satellites = orbits.map(({ ring, radius }) => {
      const satellite = new THREE.Mesh(new THREE.SphereGeometry(.062, 12, 12), satelliteMaterial);
      ring.add(satellite);
      return { satellite, radius };
    });

    const glyph = new THREE.Sprite(new THREE.SpriteMaterial({
      map: canvasTexture(320, 220, (ctx, w, h) => {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '800 148px system-ui, sans-serif';
        ctx.fillStyle = '#fff';
        ctx.fillText('Aa', w / 2, h / 2);
      }),
      transparent: true,
      depthWrite: false,
    }));
    glyph.position.set(0, .02, .96);
    glyph.scale.set(.82, .57, 1);
    group.add(glyph);

    const cards = vocabulary.map((item, index) => {
      const override = config.words?.[index];
      const word = typeof override?.word === 'string' ? override.word : item.word;
      const detail = typeof override?.detail === 'string' ? override.detail : item.detail;
      const card = new THREE.Mesh(
        new THREE.PlaneGeometry(.9, .42),
        new THREE.MeshBasicMaterial({
          map: wordTexture(word, detail, '#' + theme.chart[index].getHexString()),
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      card.position.set(item.x, item.y, item.z);
      card.rotation.set(.14, index % 2 ? -.24 : .24, index % 2 ? .11 : -.13);
      group.add(card);
      return { card, item };
    });

    return {
      resize(width, height) {
        const halfHeight = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
        const halfWidth = halfHeight * width / height;
        const compact = width < 730;
        const scale = compact ? clamp(halfWidth / 2.1, .48, .74) : clamp(halfWidth / 4.4, .64, .98);
        group.position.set(compact ? 0 : halfWidth * .45, compact ? halfHeight * .47 : 0, 0);
        group.scale.setScalar(scale);
        glyph.position.x = -group.position.x * glyph.position.z / camera.position.z;
      },
      update(time, _elapsed, { pointer }) {
        orb.rotation.set(.26 + pointer.y * .1, time * .22 + pointer.x * .15, -.31);
        satellites.forEach(({ satellite, radius }, index) => {
          const angle = time * (.54 - .16 * index) + index * 2.6;
          satellite.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
        });
        cards.forEach(({ card, item }, index) => {
          card.position.y = item.y + Math.sin(time * 1.14 + index * 1.34) * .075 + pointer.y * .05;
          card.position.x = item.x + pointer.x * .06;
        });
      },
      onTheme(next) {
        orbMaterial.color.copy(next.accent);
        wireMaterial.color.copy(next.accentSoft);
        orbitMaterial.color.copy(next.accent);
        satelliteMaterial.color.copy(next.chart[3]);
      },
    };
  },
};
