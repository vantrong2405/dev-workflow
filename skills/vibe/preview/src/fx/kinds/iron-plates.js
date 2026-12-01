import { THREE, canvasTexture, clamp } from '../kit.js';

export default {
  options: { fov: 38, cameraZ: 6.1, stillTime: 1.4 },
  setup({ scene, theme }) {
    const rack = new THREE.Group();
    const plates = new THREE.Group();
    rack.add(plates);
    scene.add(rack);
    const metal = new THREE.MeshStandardMaterial({ color: '#6d7070', metalness: .76, roughness: .31 });
    const rubber = new THREE.MeshStandardMaterial({ color: '#2b3132', roughness: .82 });
    const accent = new THREE.MeshStandardMaterial({ color: theme.accent, metalness: .25, roughness: .46 });
    const face = canvasTexture(512, 512, (g, w, h) => {
      const background = g.createRadialGradient(w / 2, h / 2, 25, w / 2, h / 2, 245);
      background.addColorStop(0, '#303937');
      background.addColorStop(1, '#172322');
      g.fillStyle = background;
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#bdc9c1';
      g.lineWidth = 3;
      g.beginPath(); g.arc(256, 256, 213, 0, Math.PI * 2); g.stroke();
      g.textAlign = 'center';
      g.fillStyle = '#eef5e6';
      g.font = 'bold 48px system-ui';
      g.fillText('LỰC STUDIO', 256, 144);
      g.font = 'bold 68px system-ui';
      g.fillText('20 KG', 256, 405);
      for (let i = 0; i < 24; i++) {
        const angle = (i / 24) * Math.PI * 2;
        g.beginPath();
        g.moveTo(256 + Math.cos(angle) * 190, 256 + Math.sin(angle) * 190);
        g.lineTo(256 + Math.cos(angle) * 200, 256 + Math.sin(angle) * 200);
        g.stroke();
      }
    });
    function cylinder(radius, length, material, z) {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 72), material);
      mesh.rotation.x = Math.PI / 2;
      mesh.position.z = z;
      plates.add(mesh);
    }
    cylinder(1.29, .24, rubber, -.55);
    cylinder(1.18, .24, accent, -.29);
    cylinder(1.16, .27, rubber, .04);
    cylinder(1.2, .055, accent, .17);
    const label = new THREE.Mesh(new THREE.CircleGeometry(1.12, 72), new THREE.MeshStandardMaterial({ map: face, roughness: .78 }));
    label.position.z = .203;
    plates.add(label);
    cylinder(.24, .09, metal, .25);
    cylinder(.095, 1.65, metal, -.15);
    cylinder(.15, .06, metal, .69);

    // Recessed finger grips make the plate legible as real gym equipment.
    const grip = new THREE.MeshStandardMaterial({ color: '#141a19', roughness: .9 });
    for (let i = 0; i < 3; i++) {
      const angle = i * Math.PI * 2 / 3 + Math.PI / 2;
      const opening = new THREE.Mesh(new THREE.CapsuleGeometry(.045, .15, 6, 12), grip);
      opening.position.set(Math.cos(angle) * .94, Math.sin(angle) * .94, .213);
      opening.rotation.z = angle - Math.PI / 2;
      plates.add(opening);
    }
    const sweep = new THREE.Group();
    rack.add(sweep);
    scene.add(new THREE.HemisphereLight('#ebffef', '#3c404b', 1.9));
    const lamp = new THREE.DirectionalLight('#e5ffe4', 3.4);
    lamp.position.set(-3, 4, 6);
    scene.add(lamp);

    return {
      resize(w, h) {
        const wide = w > 720;
        rack.position.set(wide ? clamp(w / h, 1.3, 2.7) * .86 : 0, wide ? 0 : .88, 0);
        rack.scale.setScalar(wide ? 1.12 : Math.min(.72, w / h * .84));
      },
      update(t, _dt, { pointer }) {
        plates.rotation.set(-.05, -.35 + pointer.x * .04, 0);
        sweep.rotation.z = .24 + t * .18;
      },
      onTheme(next) { accent.color.copy(next.accent); },
    };
  },
};
