// A courtyard villa with a copper roof, built entirely from local geometry.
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
  const canopy = new THREE.IcosahedronGeometry(.29, 2);
  for (const [cx, cy, cz, size] of [[0, .84, 0, .94], [.19, .69, .04, .85], [-.18, .66, .08, .91], [.04, .68, -.18, .84], [-.05, .60, .19, .70], [.23, .74, -.11, .61]]) {
    const crown = new THREE.Mesh(canopy, leaves);
    crown.position.set(cx, cy, cz);
    crown.scale.set(size, size * 1.15, size);
    tree.add(crown);
  }
}

export default {
  options: { fov: 34, cameraZ: 9, stillTime: 2 },
  setup({ scene, renderer }) {
    const display = new THREE.Group();
    const model = new THREE.Group();
    display.add(model);
    scene.add(display);

    const white = surface("#f0e3cc");
    const base = surface("#c0ae90");
    const stone = surface("#d7c3a8");
    stone.map = canvasTexture(256, 128, (c, w, h) => {
      c.fillStyle = "#f5f0e6";
      c.fillRect(0, 0, w, h);
      for (let course = 0; course < 6; course++) {
        for (let tile = -1; tile < 5; tile++) {
          const tone = 232 + Math.round(9 * Math.cos(course * 3.7 + tile));
          c.fillStyle = `rgb(${tone}, ${tone - 2}, ${tone - 5})`;
          c.fillRect(tile * 64 + (course % 2) * 32, course * h / 6, 63, h / 6 - 1);
        }
      }
    });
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
    const copper = surface("#a1553c", .58);
    const copperSeam = surface("#80412f", .64);
    const limestone = surface("#ebd5b5");
    const upholstery = surface("#c9a67e");
    const pane = new THREE.MeshPhysicalMaterial({
      color: "#c6e4df", roughness: .16, transparent: true, opacity: .24, depthWrite: false,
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
    box(model, pane, 2.4, .84, .051, .23, .59, .40);
    box(model, pane, .045, .84, 1.33, 1.40, .59, -.26);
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
    for (const x of [-.24, .24, .72, 1.23]) {
      box(model, trim, .022, .62, .033, x, 1.47, .109);
    }
    const curtains = surface("#c0b397");
    for (let fold = 0; fold < 6; fold++) {
      box(model, curtains, .035, .56, .028, .88 + fold * .043, 1.47, .112 + (fold % 2) * .012);
    }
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

    // A folded copper roof runs back from the tall timber gable facing the pool.
    const ridgeX = -.31;
    const roofY = 1.94;
    const ridgeY = 2.47;
    for (const eaveX of [-1.06, 1.56]) {
      const run = eaveX - ridgeX;
      const rise = roofY - ridgeY;
      const slope = Math.atan(rise / run);
      const length = Math.hypot(run, rise);
      const x = (ridgeX + eaveX) / 2;
      const y = (ridgeY + roofY) / 2;
      box(model, wood, length, .095, 1.7, x, y, -.47).rotation.z = slope;
      box(model, copper, length, .032, 1.72, x, y + .062, -.47).rotation.z = slope;
      for (let i = 0; i <= 12; i++) {
        box(model, copperSeam, length, .025, .014, x, y + .088, .36 - i * .137).rotation.z = slope;
      }
    }
    for (let i = 0; i < 32; i++) {
      const x = -.94 + i * .075;
      const eave = x < ridgeX ? -1.06 : 1.56;
      const height = (ridgeY - roofY) * (1 - (x - ridgeX) / (eave - ridgeX));
      box(model, wood, .062, height, .06, x, roofY + height / 2, .17);
    }

    // Inside the ground-floor glass, a reading nook and a dining pendant give the rooms scale.
    box(model, wood, 2.24, .035, 1.18, .2, .19, -.28);
    box(model, upholstery, .78, .17, .33, -.48, .30, -.32);
    box(model, upholstery, .78, .28, .09, -.48, .38, -.50);
    box(model, limestone, .45, .05, .24, -.42, .32, .07);
    box(model, wood, .12, .11, .14, -.42, .25, .07);
    box(model, wood, .55, .05, .42, .81, .49, -.27);
    box(model, trim, .08, .29, .1, .81, .34, -.27);
    box(model, trim, .012, .22, .012, .81, .92, -.27);
    const lamp = new THREE.Mesh(new THREE.ConeGeometry(.14, .095, 24), limestone);
    lamp.position.set(.81, .77, -.27);
    model.add(lamp);
    for (const x of [.26, .65]) {
      box(model, wood, .24, .055, .45, x, .085, 1.42);
      box(model, upholstery, .21, .04, .40, x, .13, 1.42);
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

    scene.add(new THREE.HemisphereLight("#fff7ed", "#6c7164", 1.65));
    const light = new THREE.DirectionalLight("#ffeddb", 2.1);
    light.position.set(-2, 6, 5);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    light.castShadow = true;
    light.shadow.mapSize.set(1024, 1024);
    Object.assign(light.shadow.camera, { left: -3.5, right: 3.5, top: 3.5, bottom: -3.5, near: .2, far: 18 });
    light.shadow.normalBias = .012;
    model.traverse(part => {
      if (part.isMesh) {
        part.castShadow = !part.material.transparent;
        part.receiveShadow = true;
      }
    });
    display.add(light, light.target);
    const fill = new THREE.DirectionalLight("#c8dfdc", 1.5);
    fill.position.set(4, 3, -4);
    scene.add(fill);
    return {
      dispose() { light.shadow.dispose(); },
      resize(width, height) {
        const compact = width <= 720;
        display.scale.setScalar(compact ? Math.min(.72, width / height * 1.05) : Math.min(1.02, width / height * .53));
        display.position.set(compact ? 0 : width / height * 1.27, compact ? .98 : -.63, 0);
      },
      update(_time, _delta, { pointer, reduced }) {
        // Keep the façade level. A small change in azimuth reveals the depth of the window bays.
        display.rotation.set(.21, .06 + (reduced ? 0 : pointer.x * .035), 0, "YXZ");
      },
    };
  },
};
