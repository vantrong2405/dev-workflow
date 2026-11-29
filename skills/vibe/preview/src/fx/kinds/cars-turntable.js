// The showroom fastback on its turntable, centered for cards (fx-panel, block effects) instead of the hero's right-hand stage layout.
// ponytail: reuses showroom.js and only re-places its display group; if showroom stops adding the display first, update the lookup.
import showroom from './showroom.js';

export default {
  options: showroom.options,
  setup(ctx) {
    const api = showroom.setup(ctx);
    const display = ctx.scene.children[0];
    return {
      ...api,
      resize(width, height, c) {
        api.resize?.(width, height, c);
        display.scale.setScalar(Math.min(0.95, (width / height) * 0.5) * (ctx.config.scale ?? 1));
        display.position.set(0, ctx.config.y ?? -0.55, 0);
      },
    };
  },
};
