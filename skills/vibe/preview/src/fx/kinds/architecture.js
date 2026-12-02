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
  setup({ scene, renderer, config }) {
    const display = new THREE.Group();
    const model = new THREE.Group();
    display.add(model);
    scene.add(display);
    const site = new THREE.Group();
    const lower = new THREE.Group();
    const lowerFrame = new THREE.Group();
    const upper = new THREE.Group();
    const upperFrame = new THREE.Group();
    const roof = new THREE.Group();
    model.add(site, lower, lowerFrame, upper, upperFrame, roof);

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
    const floor = config.viewer ? surface("#fff5ec") : wood;
    if (config.viewer) {
      floor.map = canvasTexture(512, 256, (ctx, width, height) => {
        for (let row = 0; row < 12; row++) {
          const y = row * height / 12;
          const shade = Math.round(121 + 8 * Math.cos(row * 2.7));
          ctx.fillStyle = `rgb(${shade}, ${shade - 34}, ${shade - 56})`;
          ctx.fillRect(0, y, width, height / 12 + 1);
          ctx.fillStyle = '#3a29284d';
          ctx.fillRect(0, y, width, 1);
          ctx.fillRect((row * 173 + 120) % width, y, 1, height / 12);
          ctx.fillStyle = '#f7d5aa26';
          ctx.fillRect(0, y + 5 + row % 4, width, 1);
        }
      });
    }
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
    box(site, base, 4.2, .21, 3.2, 0, -.14, 0);
    box(site, stone, 4.23, .055, 3.23, 0, -.025, 0);
    box(site, grass, 1.12, .04, 3.04, -1.48, .012, 0);
    box(site, grass, 1.22, .04, .97, 1.45, .01, -1.02);
    box(site, grass, 2.65, .04, .35, .48, .012, 1.33);
    box(site, trim, 1.63, .07, .72, .97, .03, .91);
    box(site, water, 1.53, .075, .62, .97, .034, .91);
    const ripples = [];
    if (config.centered) {
      const rippleShape = new THREE.PlaneGeometry(.92, .018);
      for (let index = 0; index < 3; index++) {
        const glaze = new THREE.MeshBasicMaterial({ color: "#e7fff5", transparent: true, opacity: .18, depthWrite: false });
        const ripple = new THREE.Mesh(rippleShape, glaze);
        ripple.rotation.x = -Math.PI / 2;
        ripple.position.set(.97, .075, .91);
        site.add(ripple);
        ripples.push(ripple);
      }
    }
    for (let step = 0; step < 4; step++) {
      box(site, white, .16, .031, .29, -1.81 + step * .28, .038, 1.02);
    }

    // Lower floor and glass façade.
    box(lower, white, 2.51, .13, 1.41, .18, .10, -.28);
    box(lower, stone, 2.42, .88, .13, .2, .59, -.94);
    box(lower, stone, .12, .9, 1.44, -1, .58, -.31);
    box(lowerFrame, pane, 2.4, .84, .051, .23, .59, .40);
    box(lowerFrame, pane, .045, .84, 1.33, 1.40, .59, -.26);
    for (let rail = 0; rail < 7; rail++) {
      box(lowerFrame, trim, .028, .9, .04, -.98 + rail * .398, .60, .435);
    }
    for (let rail = 0; rail < 4; rail++) {
      box(lowerFrame, trim, .04, .9, .027, 1.425, .60, -.90 + rail * .435);
    }

    // Overhanging upper floor with a balcony and horizontal roof line.
    box(upper, white, 2.93, .152, 1.73, .10, 1.09, -.33);
    if (config.viewer) {
      box(upper, floor, 2.14, .027, 1.24, .25, 1.18, -.48);
      box(upper, stone, 2.13, .60, .10, .25, 1.49, -1.08);
      box(upper, stone, .10, .6, 1.23, -.79, 1.49, -.50);
      box(upper, wood, .83, .11, .78, -.26, 1.25, -.58);
      box(upper, upholstery, .77, .13, .74, -.26, 1.34, -.57);
      box(upper, wood, .84, .32, .06, -.26, 1.40, -.97);
      box(upper, white, .73, .057, .52, -.26, 1.43, -.45);
      for (const x of [-.46, -.05]) box(upper, limestone, .27, .06, .17, x, 1.43, -.78);
      box(upper, wood, .22, .21, .24, .32, 1.3, -.82);
      box(upper, wood, .44, .49, .27, .95, 1.42, -.92);
      box(upper, trim, .051, .17, .012, .91, 1.46, -.77);
      box(upper, limestone, .63, .014, .48, .53, 1.20, -.25);
    } else {
      box(upper, stone, 2.06, .65, 1.19, .25, 1.47, -.54);
    }
    box(upperFrame, glass, 1.98, .6, .045, .25, 1.47, .077);
    for (const x of [-.24, .24, .72, 1.23]) {
      box(upperFrame, trim, .022, .62, .033, x, 1.47, .109);
    }
    const curtains = surface("#c0b397");
    for (let fold = 0; fold < 6; fold++) {
      box(upperFrame, curtains, .035, .56, .028, .88 + fold * .043, 1.47, .112 + (fold % 2) * .012);
    }
    box(upperFrame, glass, .052, .6, 1.14, 1.305, 1.47, -.53);
    box(roof, white, 2.44, .135, 1.49, .25, 1.86, -.50);
    box(upper, trim, 1.73, .028, .027, .48, 1.38, .44);
    for (const x of [-.375, .19, .76, 1.33]) {
      box(upper, trim, .018, .29, .018, x, 1.24, .44);
    }
    for (let slat = 0; slat < 10; slat++) {
      box(upperFrame, wood, .037, .67, .065, -.78 + slat * .052, 1.495, .11);
    }
    for (let beam = 0; beam < 6; beam++) {
      box(upperFrame, wood, .039, .035, .45, -.85 + beam * .2, 1.18, .39);
    }
    box(upper, grass, .51, .10, .22, .80, 1.19, .29);
    addTree(site, trunk, leaves, -1.57, .30, 1.1);
    addTree(site, trunk, leaves, -1.58, -.83, .78);
    addTree(site, trunk, leaves, 1.68, -.93, .82);
    addTree(site, trunk, leaves, -1.89, 1.12, .47);
    addTree(site, trunk, leaves, 1.75, 1.17, .42);
    addTree(site, trunk, leaves, .93, 1.25, .34);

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
      box(roof, wood, length, .095, 1.7, x, y, -.47).rotation.z = slope;
      box(roof, copper, length, .032, 1.72, x, y + .062, -.47).rotation.z = slope;
      for (let i = 0; i <= 12; i++) {
        box(roof, copperSeam, length, .025, .014, x, y + .088, .36 - i * .137).rotation.z = slope;
      }
    }
    for (let i = 0; i < 32; i++) {
      const x = -.94 + i * .075;
      const eave = x < ridgeX ? -1.06 : 1.56;
      const height = (ridgeY - roofY) * (1 - (x - ridgeX) / (eave - ridgeX));
      box(roof, wood, .062, height, .06, x, roofY + height / 2, .17);
    }

    // Inside the ground-floor glass, a reading nook and a dining pendant give the rooms scale.
    box(lower, floor, 2.24, .035, 1.18, .2, .19, -.28);
    box(lower, upholstery, .78, .17, .33, -.48, .30, -.32);
    box(lower, upholstery, .78, .28, .09, -.48, .38, -.50);
    box(lower, limestone, .45, .05, .24, -.42, .32, .07);
    box(lower, wood, .12, .11, .14, -.42, .25, .07);
    box(lower, wood, .55, .05, .42, .81, .49, -.27);
    box(lower, trim, .08, .29, .1, .81, .34, -.27);
    box(lower, trim, .012, .22, .012, .81, .92, -.27);
    const lamp = new THREE.Mesh(new THREE.ConeGeometry(.14, .095, 24), limestone);
    lamp.position.set(.81, .77, -.27);
    lower.add(lamp);
    if (config.viewer) {
      const textile = surface("#ece2ce");
      box(lower, textile, 1.08, .012, .65, -.44, .215, -.21);
      for (const x of [-.75, -.23]) box(lower, textile, .21, .13, .085, x, .42, -.45);
      box(lower, limestone, .69, .06, .21, -.49, .31, -.79);
      box(lower, trim, .48, .22, .023, -.50, .45, -.73);
      for (const x of [.59, 1.04]) {
        box(lower, wood, .17, .052, .20, x, .34, -.19);
        box(lower, trim, .026, .13, .026, x, .265, -.19);
        box(lower, wood, .17, .14, .033, x, .42, -.11);
      }
      for (let step = 0; step < 6; step++) {
        box(lower, limestone, .31, .10 * (step + 1), .12, 1.18, .22 + .05 * (step + 1), .27 - step * .12);
      }
    }
    for (const x of [.26, .65]) {
      box(site, wood, .24, .055, .45, x, .085, 1.42);
      box(site, upholstery, .21, .04, .40, x, .13, 1.42);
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
      setView(id) {
        const exterior = id === "exterior";
        site.visible = shadow.visible = exterior;
        lower.visible = id !== "upper";
        lowerFrame.visible = upperFrame.visible = roof.visible = exterior;
        upper.visible = id !== "interior";
      },
      resize(width, height) {
        if (config.centered) {
          display.scale.setScalar(Math.min(1.05, width / height * .94));
          display.position.set(0, -.95, 0);
          return;
        }
        const compact = width <= 720;
        display.scale.setScalar(compact ? Math.min(.72, width / height * 1.05) : Math.min(1.02, width / height * .53));
        display.position.set(compact ? 0 : width / height * 1.27, compact ? .98 : -.63, 0);
      },
      update(time, _delta, { pointer, reduced }) {
        // Keep the façade level. A small change in azimuth reveals the depth of the window bays.
        display.rotation.set(.21, .06 + (reduced ? 0 : pointer.x * .035), 0, "YXZ");
        ripples.forEach((ripple, index) => {
          const phase = (time * .31 + index / ripples.length) % 1;
          ripple.position.z = .65 + phase * .52;
          ripple.material.opacity = Math.sin(phase * Math.PI) * .32;
        });
      },
    };
  },
};
