import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { THREE, canvasTexture, clamp } from '../kit.js';

function recordTexture(label) {
  return canvasTexture(768, 768, (ctx, w, h) => {
    const x = w / 2;
    const y = h / 2;
    const radius = w * .5;
    ctx.fillStyle = '#151b22';
    ctx.fillRect(0, 0, w, h);
    const lighting = ctx.createConicGradient(.36, x, y);
    lighting.addColorStop(0, '#222b35');
    lighting.addColorStop(.18, '#0d1117');
    lighting.addColorStop(.29, '#5c7180');
    lighting.addColorStop(.46, '#131a21');
    lighting.addColorStop(.7, '#101720');
    lighting.addColorStop(.82, '#4a616a');
    lighting.addColorStop(1, '#222b35');
    ctx.fillStyle = lighting;
    ctx.fillRect(0, 0, w, h);
    for (let groove = radius - 3; groove > 101; groove -= 3.2) {
      ctx.beginPath();
      ctx.arc(x, y, groove, 0, 2 * Math.PI);
      ctx.lineWidth = groove % 7 < 2 ? 1.75 : .9;
      ctx.strokeStyle = groove % 8 < 3 ? '#69707b' : '#202931';
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(x, y, 102, 0, 2 * Math.PI);
    ctx.fillStyle = '#95ebda';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, 73, 0, 2 * Math.PI);
    ctx.strokeStyle = '#387666';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#102e2e';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 26px system-ui, sans-serif';
    ctx.fillText(label, x, y - 24, 162);
    ctx.font = '600 15px system-ui, sans-serif';
    ctx.fillText('33 RPM', x, y + 25);
  });
}

function rodBetween(start, end, radius, material) {
  const delta = end.clone().sub(start);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, delta.length(), 12), material);
  rod.position.copy(start).addScaledVector(delta, .5);
  rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
  return rod;
}

export default {
  options: { fov: 39, cameraZ: 5.75, stillTime: 1.5 },
  setup({ scene, camera, theme, config }) {
    const group = new THREE.Group();
    const deck = new THREE.Group();
    scene.add(group);
    group.add(deck);
    scene.add(new THREE.HemisphereLight(0xe7fff8, 0x39475a, 1.95));
    const light = new THREE.DirectionalLight(0xe6fff7, 3.5);
    light.position.set(-3, 5, 4);
    scene.add(light);
    const rimLight = new THREE.DirectionalLight(0x88b2fe, 1.7);
    rimLight.position.set(3, -1, -2);
    scene.add(rimLight);

    const frameMaterial = new THREE.MeshStandardMaterial({ color: theme.accent.clone().multiplyScalar(.34), roughness: .28, metalness: .52 });
    const deckMaterial = new THREE.MeshStandardMaterial({ color: 0x26333c, roughness: .32, metalness: .4 });
    const metal = new THREE.MeshStandardMaterial({ color: 0xbfcbd0, roughness: .25, metalness: .48 });
    const ink = new THREE.MeshStandardMaterial({ color: 0x182129, roughness: .42, metalness: .25 });
    const frame = new THREE.Mesh(new RoundedBoxGeometry(3.15, 2.38, .22, 3, .1), frameMaterial);
    deck.add(frame);
    const top = new THREE.Mesh(new RoundedBoxGeometry(3.02, 2.25, .08, 3, .035), deckMaterial);
    top.position.z = .135;
    deck.add(top);

    const recordGroup = new THREE.Group();
    recordGroup.position.set(-.35, .03, .21);
    deck.add(recordGroup);
    const platter = new THREE.Mesh(new THREE.CylinderGeometry(1.045, 1.045, .07, 96), metal);
    platter.rotation.x = Math.PI / 2;
    recordGroup.add(platter);
    const vinyl = new THREE.Mesh(new THREE.CircleGeometry(1.005, 96), new THREE.MeshBasicMaterial({
      map: recordTexture(typeof config.label === 'string' ? config.label : 'SÓNG ÂM'),
    }));
    vinyl.position.z = .037;
    recordGroup.add(vinyl);
    const spindle = new THREE.Mesh(new THREE.CylinderGeometry(.024, .024, .076, 16), metal);
    spindle.rotation.x = Math.PI / 2;
    spindle.position.z = .066;
    recordGroup.add(spindle);

    const arm = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(.132, .148, .14, 32), metal);
    base.rotation.x = Math.PI / 2;
    arm.position.set(1.17, .76, .24);
    arm.add(base);
    const joint = new THREE.Vector3(.02, -.64, .19);
    const stylus = new THREE.Vector3(-.55, -1.24, .12);
    arm.add(rodBetween(new THREE.Vector3(0, 0, .2), joint, .03, metal));
    arm.add(rodBetween(joint, stylus, .025, metal));
    const head = new THREE.Mesh(new RoundedBoxGeometry(.16, .26, .079, 2, .025), ink);
    head.position.copy(stylus);
    head.rotation.z = -.7;
    arm.add(head);
    deck.add(arm);

    const power = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .049, 24), metal);
    power.rotation.x = Math.PI / 2;
    power.position.set(-1.29, -.94, .21);
    deck.add(power);
    const ledMaterial = new THREE.MeshBasicMaterial({ color: theme.accent.clone().lerp(new THREE.Color(0xe9fffa), .55) });
    const led = new THREE.Mesh(new THREE.SphereGeometry(.027, 12, 10), ledMaterial);
    led.position.set(-1.06, -.94, .22);
    deck.add(led);

    const barGeometry = new THREE.BoxGeometry(.026, 1, .026);
    const barMaterial = new THREE.MeshBasicMaterial({ color: theme.accent, transparent: true, opacity: .73 });
    const bars = Array.from({ length: 27 }, (_, index) => {
      const bar = new THREE.Mesh(barGeometry, barMaterial);
      bar.position.set((index - 13) * .14, -.95, -.64);
      group.add(bar);
      return bar;
    });

    return {
      resize(width, height) {
        const halfHeight = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
        const halfWidth = halfHeight * width / height;
        const compact = width < 730;
        const scale = compact ? clamp(halfWidth / 2.3, .48, .78) : clamp(halfWidth / 4.55, .65, 1.02);
        group.position.set(compact ? 0 : halfWidth * (config.featureLeft ? -.46 : .46), compact ? halfHeight * .5 : 0, 0);
        group.scale.setScalar(scale);
      },
      update(time, _elapsed, { pointer }) {
        deck.rotation.set(.43 - pointer.y * .09, -.34 + pointer.x * .09, -.19 + Math.sin(time * .53) * .03);
        deck.position.y = Math.sin(time * .95) * .085;
        vinyl.rotation.z = -time * .48;
        arm.rotation.z = -.11 + Math.sin(time * .33) * .045;
        bars.forEach((bar, index) => {
          const envelope = .4 + .6 * Math.sin((index / (bars.length - 1)) * Math.PI);
          bar.scale.y = (.29 + Math.abs(Math.sin(index * .62 + time * 2.25)) * .58) * envelope;
          bar.position.y = -1.11 + bar.scale.y * .5;
        });
      },
      onTheme(next) {
        frameMaterial.color.copy(next.accent).multiplyScalar(.34);
        ledMaterial.color.copy(next.accent).lerp(new THREE.Color(0xe9fffa), .55);
        barMaterial.color.copy(next.accent);
      },
    };
  },
};
