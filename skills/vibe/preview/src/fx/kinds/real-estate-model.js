// The architecture house model, centered for cards (fx-panel, block effects) instead of the hero's right-hand stage layout.
// ponytail: reuses architecture.js and only re-places its display group; if architecture stops adding the display first, update the lookup.
import architecture from './architecture.js';

export default {
  options: architecture.options,
  setup(ctx) {
    const api = architecture.setup(ctx);
    const display = ctx.scene.children[0];
    return {
      ...api,
      resize(width, height, c) {
        api.resize?.(width, height, c);
        display.scale.setScalar(Math.min(1, (width / height) * 0.53) * (ctx.config.scale ?? 1));
        display.position.set(0, ctx.config.y ?? -0.7, 0);
      },
    };
  },
};
