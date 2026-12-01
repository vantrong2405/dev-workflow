// Geographic globe with glowing atmosphere, city pins and animated flight arcs.
// config: { pins: [{ lat, lon, label? }], arcs: [[fromIndex, toIndex]], focus: { lat, lon }, offsetX: 0.9, scale: 1, speed: 0.06 }
import { THREE, canvasTexture, clamp } from '../kit.js';
import { isLand } from '../earth-mask.js';

const DEG = Math.PI / 180;
const toVector = (lat, lon, radius = 1) => {
  const phi = (90 - lat) * DEG;
  const theta = (lon + 180) * DEG;
  return new THREE.Vector3(-radius * Math.sin(phi) * Math.cos(theta), radius * Math.cos(phi), radius * Math.sin(phi) * Math.sin(theta));
};

function landAtlas() {
  return canvasTexture(360, 180, (ctx, w, h) => {
    ctx.fillStyle = '#193d59';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#487d80';
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (isLand(89.5 - y, x - 179.5)) ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.strokeStyle = 'rgba(200, 230, 232, .14)';
    ctx.lineWidth = .35;
    ctx.beginPath();
    for (let x = 0; x < w; x += 15) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
    for (let y = 0; y < h; y += 15) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
    ctx.stroke();
  });
}

const glowShader = {
  vertex: 'varying vec3 vNormal; void main(){ vNormal = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragment: 'uniform vec3 color; uniform float power; varying vec3 vNormal; void main(){ float i = pow(0.72 - dot(vNormal, vec3(0.0,0.0,1.0)), power); gl_FragColor = vec4(color, 1.0) * i; }',
};

export default {
  options: { fov: 38, cameraZ: 4.2, stillTime: 2 },
  setup({ scene, camera, config, theme, size }) {
    const pins = config.pins ?? [
      { lat: 10.8, lon: 106.7, label: 'SGN' }, { lat: 21.0, lon: 105.8, label: 'HAN' }, { lat: 16.05, lon: 108.2, label: 'DAD' },
      { lat: 1.35, lon: 103.8, label: 'SIN' }, { lat: 37.5, lon: 127.0, label: 'ICN' }, { lat: 35.7, lon: 139.7, label: 'HND' }, { lat: 13.7, lon: 100.5, label: 'BKK' },
    ];
    const arcs = config.arcs ?? [[0, 1], [0, 2], [1, 4], [0, 3], [3, 5], [2, 6], [0, 5]];
    const focus = config.focus ?? { lat: 14, lon: 108 };
    const speed = config.speed ?? 0.06;

    const group = new THREE.Group();
    const globe = new THREE.Group();
    group.add(globe);
    scene.add(group);

    const routeMap = config.surface === 'atlas';
    // Core sphere (slightly translucent, tinted by the theme accent).
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.985, 64, 64), new THREE.MeshBasicMaterial(routeMap ? { map: landAtlas() } : { color: theme.accent.clone().multiplyScalar(.16), transparent: true, opacity: .94 }));
    globe.add(core);

    let dots;
    if (!routeMap) {
      // Land dots: fibonacci lattice kept where the land mask says land.
      const total = config.dots ?? 26000;
      const positions = [];
      for (let i = 0; i < total; i++) {
        const y = 1 - (i / (total - 1)) * 2;
        const radius = Math.sqrt(1 - y * y);
        const angle = Math.PI * (3 - Math.sqrt(5)) * i;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const lat = Math.asin(y) / DEG;
        const lon = Math.atan2(z, -x) / DEG - 180;
        if (isLand(lat, ((lon + 540) % 360) - 180)) positions.push(x, y, z);
      }
      const dotGeometry = new THREE.BufferGeometry();
      dotGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      const dotTexture = canvasTexture(64, 64, (g, w, h) => { const grad = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); grad.addColorStop(0, '#fff'); grad.addColorStop(0.55, '#fff'); grad.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = grad; g.fillRect(0, 0, w, h); });
      dots = new THREE.Points(dotGeometry, new THREE.PointsMaterial({ color: theme.accentSoft, size: 0.021, map: dotTexture, transparent: true, opacity: 0.95, depthWrite: false, sizeAttenuation: true }));
      globe.add(dots);
    }

    // Atmosphere glow.
    const glow = new THREE.Mesh(new THREE.SphereGeometry(1.18, 64, 64), new THREE.ShaderMaterial({
      uniforms: { color: { value: theme.accent.clone().multiplyScalar(0.8) }, power: { value: 4.2 } }, vertexShader: glowShader.vertex, fragmentShader: glowShader.fragment,
      blending: THREE.AdditiveBlending, side: THREE.BackSide, transparent: true, depthWrite: false,
    }));
    group.add(glow);

    // Pins (pulsing rings) and labels.
    const pinGroup = new THREE.Group();
    globe.add(pinGroup);
    const pinMaterial = new THREE.MeshBasicMaterial({ color: routeMap ? '#ffcf8b' : theme.accentSoft });
    const ringMaterial = new THREE.MeshBasicMaterial({ color: theme.accent.clone().lerp(new THREE.Color('#ffffff'), 0.4), transparent: true, side: THREE.DoubleSide, depthWrite: false });
    const pulses = [];
    pins.forEach((pin, index) => {
      const point = toVector(pin.lat, pin.lon, 1.005);
      const marker = new THREE.Mesh(new THREE.SphereGeometry(0.016, 16, 16), pinMaterial);
      marker.position.copy(point);
      pinGroup.add(marker);
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.02, 0.026, 32), ringMaterial.clone());
      ring.position.copy(point);
      ring.lookAt(point.clone().multiplyScalar(2));
      pinGroup.add(ring);
      pulses.push({ ring, offset: index * 0.37 });
      if (pin.label) {
        const label = new THREE.Sprite(new THREE.SpriteMaterial({
          map: canvasTexture(128, 48, (g, w, h) => { if (routeMap) { g.fillStyle = '#173247'; g.fillRect(0, 0, w, h); } g.font = routeMap ? '700 34px system-ui, sans-serif' : '600 26px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,0.92)'; g.fillText(pin.label, w / 2, h / 2); }),
          transparent: true, depthWrite: false,
        }));
        label.scale.set(routeMap ? .25 : .2, routeMap ? .094 : .075, 1);
        label.position.copy(toVector(pin.lat, pin.lon + (routeMap ? 7 : 0), 1.07));
        pinGroup.add(label);
      }
    });

    // Flight arcs with a travelling dot.
    const flights = [];
    arcs.forEach(([from, to], index) => {
      const a = toVector(pins[from].lat, pins[from].lon, 1.005);
      const b = toVector(pins[to].lat, pins[to].lon, 1.005);
      const lift = 1 + a.distanceTo(b) * 0.55;
      const mid = a.clone().add(b).multiplyScalar(0.5).normalize().multiplyScalar(lift);
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(64)), new THREE.LineBasicMaterial({ color: routeMap ? '#ffcf8b' : theme.accent.clone().lerp(new THREE.Color('#ffffff'), .55), transparent: !routeMap, opacity: routeMap ? 1 : .55 }));
      globe.add(line);
      const plane = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 12), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
      globe.add(plane);
      flights.push({ curve, plane, offset: (index * 0.173) % 1, period: 3.2 + (index % 3) * 0.8 });
    });

    // Starfield behind.
    const stars = new THREE.Points(
      new THREE.BufferGeometry().setFromPoints(Array.from({ length: 260 }, () => new THREE.Vector3((Math.random() - 0.5) * 16, (Math.random() - 0.5) * 9, -3 - Math.random() * 6))),
      new THREE.PointsMaterial({ color: '#ffffff', size: 0.02, transparent: true, opacity: 0.5, depthWrite: false }),
    );
    scene.add(stars);

    const baseRotation = -(focus.lon + 90) * DEG; // brings `focus.lon` to the camera
    group.scale.setScalar(config.scale ?? 1);
    const place = (w, h) => { group.position.x = (config.offsetX ?? 0.95) * clamp(w / h, 0.6, 1.8) * 0.62 * (w / h > 1.05 ? 1 : 0); group.position.y = w / h > 1.05 ? 0 : -0.35; };
    place(size.w, size.h);

    return {
      update(t, dt, ctx) {
        globe.rotation.y = baseRotation + Math.sin(t * speed * 3) * 0.5 + ctx.pointer.x * 0.25; // sways around the focus so the home city stays in view
        globe.rotation.x = focus.lat * DEG * 0.55 + ctx.pointer.y * -0.1;
        flights.forEach(flight => {
          const u = ((t / flight.period + flight.offset) % 1);
          flight.plane.position.copy(flight.curve.getPoint(u));
          flight.plane.scale.setScalar(0.7 + Math.sin(u * Math.PI) * 0.8);
        });
        pulses.forEach(({ ring, offset }) => {
          const u = ((t * 0.6 + offset) % 1);
          ring.scale.setScalar(1 + u * 2.6);
          ring.material.opacity = (1 - u) * 0.85;
        });
        stars.rotation.z = t * 0.004;
      },
      resize: place,
      onTheme(next) {
        if (dots) {
          core.material.color.copy(next.accent).multiplyScalar(.16);
          dots.material.color.copy(next.accentSoft);
        }
        glow.material.uniforms.color.value.copy(next.accent).multiplyScalar(0.8);
      },
    };
  },
};
