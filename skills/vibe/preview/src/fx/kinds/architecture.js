// A rotating tropical residence study, built entirely from local geometry.
import { THREE, canvasTexture } from "../kit.js";

const surface = (color, roughness = .78) => new THREE.MeshStandardMaterial({ color, roughness });

function box(parent, material, width, height, depth, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function addTree(parent, trunk, leaves, x, z, scale) {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);
  tree.scale.setScalar(scale);
  parent.add(tree);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(.024, .048, .62, 7), trunk);
  stem.position.y = .31;
  tree.add(stem);
  const canopy = new THREE.IcosahedronGeometry(.38, 1);
  for (const [cx, cy, cz, size] of [[0, .73, 0, 1], [.21, .62, .03, .7], [-.18, .58, .08, .72]]) {
    const crown = new THREE.Mesh(canopy, leaves);
    crown.position.set(cx, cy, cz);
    crown.scale.set(size, size * 1.15, size);
    tree.add(crown);
  }
}

export default {
  options: { fov: 34, cameraZ: 9, stillTime: 2 },
  setup({ scene, theme, reduced }) {
    const display = new THREE.Group();
    const model = new THREE.Group();
    display.add(model);
    scene.add(display);

    const white = surface("#f0e3cc");
    const base = surface("#c0ae90");
    const stone = surface("#dcccb2");
    const wood = surface("#704e31");
    const trim = surface("#293c35");
    const glass = new THREE.MeshPhysicalMaterial({
      color: "#6e9482", metalness: .18, roughness: .2, clearcoat: .7,
    });
    const grass = surface("#8d9567");
    const leaves = surface("#526849");
    const trunk = surface("#5b4531");
    const water = new THREE.MeshPhysicalMaterial({
      color: "#59a9a4", metalness: .1, roughness: .24, clearcoat: .8,
    });
    const accentLines = new THREE.LineBasicMaterial({
      color: theme.accent, transparent: true, opacity: .37,
    });

    // Ground plinth and landscaping.
    box(model, base, 4.2, .21, 3.2, 0, -.14, 0);
    box(model, stone, 4.23, .055, 3.23, 0, -.025, 0);
    box(model, grass, 1.12, .04, 3.04, -1.48, .012, 0);
    box(model, grass, 1.22, .04, .97, 1.45, .01, -1.02);
    box(model, grass, 2.65, .04, .35, .48, .012, 1.33);
    box(model, trim, 1.63, .07, .72, .97, .03, .91);
    box(model, water, 1.53, .075, .62, .97, .034, .91);
    for (let step = 0; step < 4; step++) {
      box(model, white, .16, .031, .29, -1.81 + step * .28, .038, 1.02);
    }

    // Lower floor and glass façade.
    box(model, white, 2.51, .13, 1.41, .18, .10, -.28);
    box(model, stone, 2.42, .88, .13, .2, .59, -.94);
    box(model, stone, .12, .9, 1.44, -1, .58, -.31);
    box(model, glass, 2.4, .84, .051, .23, .59, .40);
    box(model, glass, .045, .84, 1.33, 1.40, .59, -.26);
    for (let rail = 0; rail < 7; rail++) {
      box(model, trim, .028, .9, .04, -.98 + rail * .398, .60, .435);
    }
    for (let rail = 0; rail < 4; rail++) {
      box(model, trim, .04, .9, .027, 1.425, .60, -.90 + rail * .435);
    }

    // Overhanging upper floor with a balcony and horizontal roof line.
    box(model, white, 2.93, .152, 1.73, .10, 1.09, -.33);
    box(model, stone, 2.06, .65, 1.19, .25, 1.47, -.54);
    box(model, glass, 1.98, .6, .045, .25, 1.47, .077);
    box(model, glass, .052, .6, 1.14, 1.305, 1.47, -.53);
    box(model, white, 2.44, .135, 1.49, .25, 1.86, -.50);
    box(model, trim, 1.73, .028, .027, .48, 1.38, .44);
    for (const x of [-.375, .19, .76, 1.33]) {
      box(model, trim, .018, .29, .018, x, 1.24, .44);
    }
    for (let slat = 0; slat < 10; slat++) {
      box(model, wood, .037, .67, .065, -.78 + slat * .052, 1.495, .11);
    }
    for (let beam = 0; beam < 6; beam++) {
      box(model, wood, .039, .035, .45, -.85 + beam * .2, 1.18, .39);
    }
    box(model, grass, .51, .10, .22, .80, 1.19, .29);
    addTree(model, trunk, leaves, -1.57, .30, 1.1);
    addTree(model, trunk, leaves, -1.58, -.83, .78);
    addTree(model, trunk, leaves, 1.68, -.93, .82);
    addTree(model, trunk, leaves, -1.89, 1.12, .47);
    addTree(model, trunk, leaves, 1.75, 1.17, .42);
    addTree(model, trunk, leaves, .93, 1.25, .34);

    // Fine measuring lines put the house on an architectural model board.
    const guides = new THREE.Group();
    display.add(guides);
    const runs = [
      [[-2.22, -.18, 1.81], [2.22, -.18, 1.81]],
      [[2.42, -.18, -1.66], [2.42, -.18, 1.67]],
      [[-2.22, -.18, 1.71], [-2.22, -.18, 1.91]],
      [[2.22, -.18, 1.71], [2.22, -.18, 1.91]],
      [[2.32, -.18, -1.66], [2.52, -.18, -1.66]],
      [[2.32, -.18, 1.67], [2.52, -.18, 1.67]],
    ];
    for (const segment of runs) {
      const geometry = new THREE.BufferGeometry().setFromPoints(segment.map(point => new THREE.Vector3(...point)));
      guides.add(new THREE.Line(geometry, accentLines));
    }

    const shadowTexture = canvasTexture(96, 96, (canvas, width, height) => {
      const center = width / 2;
      const gradient = canvas.createRadialGradient(center, center, 8, center, center, center);
      gradient.addColorStop(0, "rgba(45, 32, 17, .45)");
      gradient.addColorStop(.47, "rgba(45, 32, 17, .32)");
      gradient.addColorStop(1, "rgba(45, 32, 17, 0)");
      canvas.fillStyle = gradient;
      canvas.fillRect(0, 0, width, height);
    });
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(5.9, 4.6),
      new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(.1, -.29, .1);
    display.add(shadow);

    scene.add(new THREE.HemisphereLight("#fff8e2", "#7b8570", 2.25));
    const light = new THREE.DirectionalLight("#fff1cc", 2.4);
    light.position.set(-2, 6, 5);
    scene.add(light);
    const fill = new THREE.DirectionalLight("#c8dfdc", 1.5);
    fill.position.set(4, 3, -4);
    scene.add(fill);
    return {
      resize(width, height) {
        const compact = width <= 720;
        display.scale.setScalar(compact ? Math.min(.72, width / height * 1.05) : Math.min(1.02, width / height * .53));
        display.position.set(compact ? 0 : width / height * 1.27, compact ? .98 : -.63, 0);
      },
      update(time, _delta, { pointer }) {
        display.rotation.set(.44 + (reduced ? 0 : pointer.y * -.05), -.43 + Math.sin(time * .45) * .14 + (reduced ? 0 : pointer.x * .15), 0);
      },
      onTheme(next) {
        accentLines.color.copy(next.accent);
      },
    };
  },
};
