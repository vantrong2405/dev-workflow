import { THREE } from '../kit.js';

// A moving anamorphic viewfinder laid over the practical still behind the canvas.
export default {
  options: { cameraZ: 7, fov: 40, stillTime: 6.3 },
  setup({ scene, theme, pointer }) {
    const rig = new THREE.Group();
    scene.add(rig);

    const line = new THREE.LineBasicMaterial({ color: theme.accent, transparent: true, opacity: 0.68 });
    const soft = new THREE.LineBasicMaterial({ color: 0x78c9cc, transparent: true, opacity: 0.32 });
    const bright = new THREE.LineBasicMaterial({ color: 0xd3f5e8, transparent: true, opacity: 0.84 });
    const addLine = (group, points, material) => {
      const shape = new THREE.BufferGeometry().setFromPoints(points.map(([x, y, z = 0]) => new THREE.Vector3(x, y, z)));
      group.add(new THREE.Line(shape, material));
    };

    const layers = [-0.8, -0.15, 0.47].map((depth, index) => {
      const frame = new THREE.Group();
      const width = 1.75 - index * 0.125;
      const height = 1.13 - index * 0.045;
      const arm = index === 2 ? 0.42 : 0.3;
      for (const dx of [-1, 1]) for (const dy of [-1, 1]) {
        addLine(frame, [[dx * width, dy * (height - arm)], [dx * width, dy * height], [dx * (width - arm), dy * height]], index === 2 ? bright : soft);
      }
      frame.position.z = depth;
      rig.add(frame);
      return frame;
    });

    const front = layers.at(-1);
    addLine(front, [[-0.14, 0], [-0.045, 0]], bright);
    addLine(front, [[0.045, 0], [0.14, 0]], bright);
    addLine(front, [[0, -0.14], [0, -0.045]], bright);
    addLine(front, [[0, 0.045], [0, 0.14]], bright);
    for (let index = -5; index <= 5; index++) {
      const x = index * 0.215;
      addLine(front, [[x, -1.02], [x, -1.02 + (index % 5 === 0 ? 0.13 : 0.072)]], line);
    }

    const beacon = new THREE.Mesh(new THREE.CircleGeometry(0.045, 18), new THREE.MeshBasicMaterial({ color: 0xffbf82 }));
    beacon.position.set(1.39, 0.9, 0.01);
    front.add(beacon);
    const sweep = new THREE.Group();
    for (let index = 0; index < 3; index++) {
      addLine(sweep, [[-1.4, index * 0.012], [1.4, index * 0.012]], index === 0 ? line : soft);
    }
    sweep.position.z = 0.51;
    rig.add(sweep);

    let centerX = 2;
    let centerY = 0.38;
    let aim = 0.9;
    return {
      resize(width, height) {
        const narrow = width < 730;
        const aspect = width / height;
        centerX = narrow ? Math.min(0.5, aspect * 0.57) : aspect * 1.36;
        centerY = narrow ? 1.12 : 0.34;
        aim = narrow ? Math.min(0.6, aspect * 0.67) : 0.97;
        rig.scale.setScalar(aim);
      },
      update(time) {
        rig.position.set(centerX + Math.sin(time * 0.36) * 0.09, centerY + Math.cos(time * 0.38) * 0.06, 0);
        rig.rotation.set(0.09 + pointer.y * 0.08, -0.25 + Math.sin(time * 0.42) * 0.11 + pointer.x * 0.12, -0.09);
        layers[0].rotation.z = Math.sin(time * 0.24) * 0.045;
        layers[1].rotation.z = Math.cos(time * 0.28) * 0.06;
        sweep.position.y = Math.sin(time * 0.76) * 0.77;
        beacon.scale.setScalar(0.8 + Math.sin(time * 3) * 0.12);
      },
      onTheme(next) { line.color.copy(next.accent); },
    };
  },
};
