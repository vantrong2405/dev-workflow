import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { THREE, canvasTexture } from './kit.js';

const finish = (color, roughness = .65, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });

function piece(group, material, size, center, radius = .07) {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(...size, 3, radius), material);
  mesh.position.set(...center);
  group.add(mesh);
  return mesh;
}

function clusterTexture() {
  return canvasTexture(480, 220, (ctx, w, h) => {
    ctx.fillStyle = '#121b26';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#3e586a';
    ctx.lineWidth = 2;
    for (let x = 48; x < w; x += 48) {
      ctx.beginPath(); ctx.moveTo(x, 145); ctx.lineTo(x, 176); ctx.stroke();
    }
    ctx.fillStyle = '#eef6fc';
    ctx.font = '600 80px system-ui';
    ctx.fillText('0', 34, 123);
    ctx.font = '500 27px system-ui';
    ctx.fillText('km/h', 89, 120);
    ctx.fillStyle = '#f7bb9b';
    ctx.font = '650 27px system-ui';
    ctx.fillText('QUARTZ GT', 248, 55);
    ctx.fillStyle = '#a8dfe1';
    ctx.fillRect(251, 119, 152, 7);
  });
}

export function buildCabin() {
  const cabin = new THREE.Group();
  const carpet = finish('#292329', .94);
  const dark = finish('#261f26', .55);
  const black = finish('#19191d', .42);
  const leather = finish('#86333a', .66);
  const bolster = finish('#54282f', .7);
  const thread = finish('#dc867c', .85);
  const metal = finish('#a7a4ad', .31, .72);
  const glass = finish('#907c89', .25, .58);

  piece(cabin, carpet, [1.87, .15, 3.15], [0, .37, -.08], .1);
  piece(cabin, black, [1.80, .34, .50], [0, .91, 1.12], .16);
  piece(cabin, dark, [1.83, .14, .57], [0, 1.09, 1.13], .07);
  piece(cabin, metal, [1.69, .021, .026], [0, 1.015, .827], .008);
  piece(cabin, black, [.32, .29, 1.28], [0, .68, .14], .09);
  piece(cabin, glass, [.28, .025, .50], [0, .832, .29], .014);
  piece(cabin, dark, [.25, .065, .34], [0, .843, -.22], .03);
  for (const z of [.39, .58]) {
    const holder = new THREE.Mesh(new THREE.TorusGeometry(.047, .008, 9, 26), metal);
    holder.rotation.x = Math.PI / 2;
    holder.position.set(0, .852, z);
    cabin.add(holder);
  }

  const display = new THREE.Mesh(
    new THREE.PlaneGeometry(.53, .24),
    new THREE.MeshBasicMaterial({ map: clusterTexture(), side: THREE.DoubleSide }),
  );
  display.rotation.y = Math.PI;
  display.rotation.x = -.17;
  display.position.set(.17, 1.137, .806);
  cabin.add(display);
  piece(cabin, black, [.59, .29, .047], [.17, 1.139, .84], .022);

  const steering = new THREE.Group();
  steering.position.set(-.49, 1.01, .64);
  steering.rotation.x = -.26;
  steering.add(new THREE.Mesh(new THREE.TorusGeometry(.164, .025, 14, 48), black));
  piece(steering, metal, [.257, .028, .023], [0, -.036, .003], .012);
  piece(steering, metal, [.037, .133, .025], [0, -.08, .004], .01);
  piece(steering, dark, [.137, .104, .055], [0, -.013, -.019], .04);
  cabin.add(steering);
  for (const x of [-.60, -.44]) {
    piece(cabin, metal, [.075, .12, .04], [x, .54, .96], .012).rotation.x = -.3;
  }

  for (const x of [-.53, .53]) {
    piece(cabin, dark, [.46, .077, .54], [x, .51, -.17], .035);
    piece(cabin, leather, [.40, .14, .53], [x, .61, -.16], .069);
    piece(cabin, leather, [.38, .52, .15], [x, .85, -.421], .071).rotation.x = -.14;
    piece(cabin, leather, [.24, .16, .14], [x, 1.184, -.46], .049);
    for (const side of [-1, 1]) {
      piece(cabin, bolster, [.079, .093, .48], [x + side * .169, .68, -.14], .038);
      piece(cabin, bolster, [.069, .42, .107], [x + side * .16, .876, -.347], .032).rotation.x = -.14;
      piece(cabin, thread, [.008, .015, .43], [x + side * .115, .685, -.15], .003);
    }
    piece(cabin, black, [.057, .21, 1.43], [Math.sign(x) * .905, .60, -.07], .024);
  }
  piece(cabin, leather, [1.36, .13, .42], [0, .60, -1.03], .06);
  piece(cabin, bolster, [1.34, .28, .11], [0, .73, -1.23], .05).rotation.x = -.17;
  for (const x of [-.4, .4]) piece(cabin, leather, [.24, .13, .13], [x, .934, -1.22], .046);
  return cabin;
}
