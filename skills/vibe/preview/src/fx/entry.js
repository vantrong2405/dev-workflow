// Bundle entry for exported kits (assets/fx.js): mounts every [data-fx] on the page.
import { mountFx } from './index.js';
const run = () => mountFx(document);
if (document.readyState === 'loading') addEventListener('DOMContentLoaded', run); else run();
window.AkFx = { mount: run };
