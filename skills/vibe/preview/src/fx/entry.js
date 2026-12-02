// Bundle entry for exported kits (assets/fx.js): mounts every [data-fx] on the page.
import { mountFx } from './index.js';
import { bindModelViewer } from './model-viewer.js';
const run = () => {
  mountFx(document);
  document.querySelectorAll('[data-model-viewer]').forEach(bindModelViewer);
};
if (document.readyState === 'loading') addEventListener('DOMContentLoaded', run); else run();
window.AkFx = { mount: run };
