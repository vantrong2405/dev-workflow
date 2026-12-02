// A conceptual electric fastback on a slowly turning studio display.
import { THREE, canvasTexture } from "../kit.js";
import { buildCabin } from "../showroom-cabin.js";

function sculpt(sections, material) {
  const segments = 32;
  const positions = [];
  const indices = [];
  for (const [z, width, bottom, top, exponent] of sections) {
    for (let index = 0; index < segments; index++) {
      const angle = index / segments * Math.PI * 2;
      const x = Math.cos(angle);
      const y = Math.sin(angle);
      positions.push(
        Math.sign(x) * Math.abs(x) ** exponent * width,
        (top + bottom) / 2 + Math.sign(y) * Math.abs(y) ** exponent * (top - bottom) / 2,
        z,
      );
    }
  }
  for (let slice = 0; slice < sections.length - 1; slice++) {
    for (let index = 0; index < segments; index++) {
      const a = slice * segments + index;
      const b = slice * segments + (index + 1) % segments;
      indices.push(a, b, a + segments, b, b + segments, a + segments);
    }
  }
  const end = (sections.length - 1) * segments;
  const frontCenter = sections.length * segments;
  const backCenter = frontCenter + 1;
  const [back, front] = [sections[0], sections.at(-1)];
  positions.push(0, (front[2] + front[3]) / 2, front[0], 0, (back[2] + back[3]) / 2, back[0]);
  for (let index = 0; index < segments; index++) {
    const next = (index + 1) % segments;
    indices.push(frontCenter, end + index, end + next, backCenter, next, index);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, material);
}

function lightBar(points, color, radius) {
  const curve = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)));
  const geometry = new THREE.TubeGeometry(curve, 36, radius, 6);
  return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color }));
}

export default {
  options: { fov: 34, cameraZ: 9.3, stillTime: 2.4 },
  setup({ scene, theme, reduced, config }) {
    const display = new THREE.Group();
    const car = new THREE.Group();
    display.add(car);
    scene.add(display);

    const paint = new THREE.MeshPhysicalMaterial({
      color: "#be2038", metalness: .18, roughness: .25, clearcoat: 1, clearcoatRoughness: .15,
    });
    const glass = new THREE.MeshPhysicalMaterial({
      color: "#18202f", metalness: .22, roughness: .25, clearcoat: 1, clearcoatRoughness: .1,
    });
    const trim = new THREE.MeshStandardMaterial({ color: "#16141b", roughness: .65 });
    const alloy = new THREE.MeshStandardMaterial({ color: "#a9b7c7", metalness: .35, roughness: .4 });
    const rubber = new THREE.MeshStandardMaterial({ color: "#151620", roughness: .9 });

    car.add(sculpt([
      [-2.39, .72, .49, .78, .48], [-2.25, .96, .42, .89, .42],
      [-1.77, 1.02, .43, 1.03, .45], [-.90, 1.00, .46, 1.04, .44],
      [-.1, 1.04, .45, 1.00, .48], [.87, 1.05, .43, .96, .46],
      [1.58, 1.025, .46, .91, .42], [2.04, .98, .46, .83, .49],
      [2.28, .87, .47, .75, .49], [2.35, .63, .48, .68, .53],
    ], paint));
    car.add(sculpt([
      [-1.87, .53, .96, 1.00, .75], [-1.54, .73, .98, 1.14, .59],
      [-1.20, .82, .98, 1.36, .6], [-.80, .81, .97, 1.50, .50],
      [-.25, .81, .96, 1.52, .48], [.14, .82, .95, 1.46, .51],
      [.50, .86, .94, 1.31, .60], [.87, .80, .92, 1.14, .63], [1.09, .72, .91, .99, .74],
    ], glass));

    // Horizontal light signatures and lower grille.
    car.add(lightBar([
      [-.97, .745, 2.035], [-.79, .731, 2.224], [-.54, .717, 2.316], [0, .708, 2.351],
      [.54, .717, 2.316], [.79, .731, 2.224], [.97, .745, 2.035],
    ], "#fff2eb", .023));
    car.add(lightBar([
      [-.90, .795, -2.18], [-.65, .782, -2.367], [0, .76, -2.396],
      [.65, .782, -2.367], [.90, .795, -2.18],
    ], "#ff4768", .026));
    car.add(sculpt([[2.266, .60, .45, .55, .44], [2.354, .59, .49, .56, .42]], trim));

    const spokeShape = new THREE.BoxGeometry(.221, .024, .022);
    const tireShape = new THREE.CylinderGeometry(.412, .412, .228, 36);
    const rimShape = new THREE.CylinderGeometry(.321, .321, .047, 30);
    const capShape = new THREE.CylinderGeometry(.076, .076, .027, 20);
    for (const side of [-1, 1]) {
      for (const z of [-1.42, 1.47]) {
        const wheel = new THREE.Group();
        wheel.position.set(side * .944, .43, z);
        wheel.rotation.z = side * -Math.PI / 2;
        car.add(wheel);
        wheel.add(new THREE.Mesh(tireShape, rubber));
        const rim = new THREE.Mesh(rimShape, trim);
        rim.position.y = .106;
        wheel.add(rim);
        const lip = new THREE.Mesh(new THREE.TorusGeometry(.306, .017, 8, 36), alloy);
        lip.rotation.x = -Math.PI / 2;
        lip.position.y = .133;
        wheel.add(lip);
        const cap = new THREE.Mesh(capShape, alloy);
        cap.position.y = .138;
        wheel.add(cap);
        for (let spoke = 0; spoke < 7; spoke++) {
          const angle = spoke / 7 * Math.PI * 2;
          const mesh = new THREE.Mesh(spokeShape, alloy);
          mesh.rotation.y = -angle;
          mesh.position.set(Math.cos(angle) * .182, .135, Math.sin(angle) * .182);
          wheel.add(mesh);
        }
      }
      const mirror = new THREE.Mesh(new THREE.SphereGeometry(.13, 16, 12), paint);
      mirror.position.set(side * .92, 1.13, .67);
      mirror.scale.set(1.15, .37, .8);
      car.add(mirror);
    }

    const ground = new THREE.Mesh(
      new THREE.CylinderGeometry(2.86, 2.92, .16, 96),
      new THREE.MeshStandardMaterial({ color: "#211820", metalness: .23, roughness: .75 }),
    );
    ground.position.y = -.10;
    display.add(ground);

    const ringMaterial = new THREE.MeshBasicMaterial({
      color: theme.accentSoft, transparent: true, opacity: .68, depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.86, .016, 8, 120), ringMaterial);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -.014;
    display.add(ring);
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(2.71, .009, 8, 96), ringMaterial.clone());
    innerRing.material.opacity = .30;
    innerRing.rotation.copy(ring.rotation);
    innerRing.position.y = -.013;
    display.add(innerRing);

    const shadowTexture = canvasTexture(96, 96, (canvas, width, height) => {
      const center = width / 2;
      const gradient = canvas.createRadialGradient(center, center, 5, center, center, center);
      gradient.addColorStop(0, "rgba(4, 3, 8, .92)");
      gradient.addColorStop(.55, "rgba(4, 3, 8, .50)");
      gradient.addColorStop(1, "rgba(4, 3, 8, 0)");
      canvas.fillStyle = gradient;
      canvas.fillRect(0, 0, width, height);
    });
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.95, 5.47),
      new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false }),
    );
    shadow.rotation.x = -Math.PI / 2;
    car.add(shadow);
    scene.add(new THREE.HemisphereLight("#e9e7ff", "#33243b", 2.35));
    const key = new THREE.DirectionalLight("#fff0e0", 3.10);
    key.position.set(-3, 6, 3);
    scene.add(key);
    const rimLight = new THREE.DirectionalLight("#d0e3ff", 2.7);
    rimLight.position.set(4, 3, -3);
    scene.add(rimLight);
    const cabin = config.viewer ? buildCabin() : null;
    if (cabin) display.add(cabin);

    return {
      setView(id) {
        const exterior = id === "exterior";
        car.visible = ground.visible = ring.visible = innerRing.visible = exterior;
        if (cabin) cabin.visible = !exterior;
      },
      resize(width, height) {
        const compact = width <= 720;
        if (config.turntable) {
          display.scale.setScalar(Math.min(1.32, width / height * (compact ? .94 : 1.33)));
          display.position.set(0, -.26, 0);
        } else {
          display.scale.setScalar(compact ? Math.min(.74, width / height * 1.08) : Math.min(.95, width / height * .49));
          display.position.set(compact ? 0 : width / height * 1.03, compact ? 1.04 : -.72, 0);
        }
        display.rotation.x = .12;
      },
      update(time, _delta, { pointer }) {
        const turn = config.turntable ? Math.sin(time * .64) * .17 + pointer.x * .34 : pointer.x * .07;
        car.rotation.y = -1.01 + (reduced ? 0 : turn);
        ringMaterial.opacity = .55 + Math.sin(time * .9) * .11;
      },
      onTheme(next) {
        ringMaterial.color.copy(next.accentSoft);
        innerRing.material.color.copy(next.accentSoft);
      },
    };
  },
};
