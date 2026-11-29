import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { THREE, canvasTexture } from '../kit.js';
import { fitScene, lightScene } from '../scenery.js';

function coverTexture(title, color, lineColor, index) {
  return canvasTexture(420, 584, (ctx, w, h) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = lineColor;
    ctx.fillRect(0, 0, 38, h);
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(61, 35, 329, 510);
    ctx.font = '700 29px system-ui, sans-serif';
    ctx.fillText('HỌC HAY', 87, 124);
    ctx.font = '800 67px system-ui, sans-serif';
    title.split(' ').forEach((word, row) => ctx.fillText(word, 85, 268 + row * 72, 290));
    ctx.font = '650 26px system-ui, sans-serif';
    ctx.fillText('TẬP 0' + (index + 1), 89, 503);
  });
}

export default {
  options: { fov: 39, cameraZ: 5.2, stillTime: 1.5 },
  setup({ scene, camera, theme }) {
    lightScene(scene);
    const group = new THREE.Group();
    scene.add(group);
    const items = [
      { title: 'DỮ LIỆU', hue: 0x23309a, paper: '#353dad', line: '#e5e4ff', x: -.67, y: -.03, z: -.15, angle: .28 },
      { title: 'THIẾT KẾ', hue: 0x6543c2, paper: '#7650be', line: '#f8ecff', x: .03, y: .04, z: .31, angle: -.08 },
      { title: 'KINH DOANH', hue: 0xae5f39, paper: '#bc5b3a', line: '#fff0d8', x: .72, y: -.09, z: -.21, angle: -.33 },
    ];
    const pages = new THREE.MeshStandardMaterial({ color: 0xfdf2df, roughness: .74 });
    const books = items.map((item, index) => {
      const book = new THREE.Group();
      const binding = new THREE.MeshStandardMaterial({ color: item.hue, roughness: .4, metalness: .08 });
      book.add(new THREE.Mesh(new RoundedBoxGeometry(.78, 1.38, .23, 3, .045), binding));
      const bookPages = new THREE.Mesh(new RoundedBoxGeometry(.73, 1.27, .21, 2, .024), pages);
      bookPages.position.x = .048;
      book.add(bookPages);
      const cover = new THREE.Mesh(new THREE.PlaneGeometry(.77, 1.37), new THREE.MeshBasicMaterial({ map: coverTexture(item.title, item.paper, item.line, index) }));
      cover.position.z = .119;
      book.add(cover);
      book.position.set(item.x, item.y, item.z);
      group.add(book);
      return book;
    });

    const arch = new THREE.Mesh(new THREE.TorusGeometry(1.19, .013, 12, 120), new THREE.MeshBasicMaterial({ color: theme.accent, transparent: true, opacity: .48 }));
    arch.rotation.set(.64, .27, .08);
    arch.position.z = -.51;
    group.add(arch);
    const starGeometry = new THREE.OctahedronGeometry(.09);
    const starMaterial = new THREE.MeshStandardMaterial({ color: 0xffcc70, metalness: .26, roughness: .35 });
    const stars = [[-1.05, .81], [1.07, .61], [.9, -.72]].map(([x, y]) => {
      const star = new THREE.Mesh(starGeometry, starMaterial);
      star.position.set(x, y, .14);
      group.add(star);
      return star;
    });
    return {
      resize(width, height) { fitScene(group, camera, width, height, 1.5, 1.21); },
      update(time) {
        group.rotation.set(.16, .25 + Math.sin(time * .52) * .14, .045);
        books.forEach((book, index) => {
          const item = items[index];
          book.position.y = item.y + Math.sin(time * 1.02 + index * 1.52) * .09;
          book.rotation.set(-.06, index === 0 ? -.32 : .16, item.angle);
        });
        stars.forEach((star, index) => star.rotation.set(time * .64 + index, time * .7, index * .4));
      },
      onTheme(next) { arch.material.color.copy(next.accent); },
    };
  },
};
