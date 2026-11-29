import { THREE, clamp } from '../kit.js';

export default {
  options: { fov: 37, cameraZ: 6, stillTime: 2.1 },
  setup({ scene, theme, config }) {
    const exhibit = new THREE.Group();
    const heart = new THREE.Group();
    scene.add(exhibit);
    exhibit.add(heart);

    const silhouette = new THREE.Shape();
    silhouette.moveTo(0, -1.13);
    silhouette.bezierCurveTo(-.38, -.7, -1.28, -.15, -1.24, .5);
    silhouette.bezierCurveTo(-1.19, 1.34, -.37, 1.33, 0, .72);
    silhouette.bezierCurveTo(.37, 1.33, 1.19, 1.34, 1.24, .5);
    silhouette.bezierCurveTo(1.28, -.15, .38, -.7, 0, -1.13);

    const body = new THREE.Mesh(
      new THREE.ExtrudeGeometry(silhouette, { depth: .36, bevelThickness: .17, bevelSize: .16, bevelSegments: 8, curveSegments: 24 }),
      new THREE.MeshPhysicalMaterial({ color: theme.accent, metalness: .22, roughness: .23, clearcoat: 1 }),
    );
    body.position.z = -.18;
    heart.add(body);
    const beat = new THREE.CatmullRomCurve3([
      [-1.05, .15], [-.55, .15], [-.36, .32], [-.18, -.12], [.06, .58], [.27, -.19], [.44, .15], [1.05, .15],
    ].map(([x, y]) => new THREE.Vector3(x, y, .41)), false, 'centripetal');
    heart.add(new THREE.Mesh(new THREE.TubeGeometry(beat, 64, .025, 8, false), new THREE.MeshBasicMaterial({ color: '#e2fffb' })));
    const tracer = new THREE.Mesh(new THREE.SphereGeometry(.069, 12, 12), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
    heart.add(tracer);

    const rings = [1.58, 1.79, 2.04].map((radius, index) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, .009, 6, 92), new THREE.MeshBasicMaterial({
        color: '#adf4e9', transparent: true, opacity: .28 - index * .06,
      }));
      ring.rotation.set(.36 + index * .29, -.26 + index * .21, 0);
      exhibit.add(ring);
      return ring;
    });
    scene.add(new THREE.HemisphereLight('#f2fffe', '#176c72', 2.2));
    const key = new THREE.DirectionalLight('#d4fffa', 3.1);
    key.position.set(-2, 3, 5);
    scene.add(key);

    return {
      resize(w, h) {
        // config.centered: heart centered in a small scene (heading accent, fx-panel), not offset beside hero copy.
        if (config.centered) { exhibit.position.set(0, 0, 0); exhibit.scale.setScalar(.95 * Math.min(1, w / h / 1.2)); return; }
        const wide = w > 720;
        exhibit.position.set(wide ? clamp(w / h, 1.3, 2.7) * .82 : 0, wide ? .05 : .81, 0);
        exhibit.scale.setScalar(wide ? 1 : Math.min(.7, w / h * .82));
      },
      update(t, _dt, { pointer }) {
        const pulse = 1 + Math.pow(Math.max(0, Math.sin(t * Math.PI * 1.9)), 9) * .05;
        heart.scale.setScalar(pulse);
        heart.rotation.set(-.1 + pointer.y * .1, -.27 + Math.sin(t * .9) * .18 + pointer.x * .13, .08);
        rings[1].rotation.z = t * .17;
        tracer.position.copy(beat.getPoint((t * .65) % 1));
      },
      onTheme(next) { body.material.color.copy(next.accent); },
    };
  },
};
