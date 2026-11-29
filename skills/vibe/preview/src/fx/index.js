// Registry: every file in ./kinds/ is an effect named after the file. `<section data-fx="globe" data-fx-config='{...}'>` mounts it.
import { createStage } from './kit.js';

const modules = import.meta.glob('./kinds/*.js', { eager: true });
export const kinds = Object.fromEntries(Object.entries(modules).map(([path, module]) => [path.match(/\/([^/]+)\.js$/)[1], module.default]));

export function mountFx(root = document) {
  const elements = root.matches?.('[data-fx]') ? [root] : root.querySelectorAll('[data-fx]');
  for (const element of elements) {
    if (element.__fx) continue;
    const effect = kinds[element.dataset.fx];
    const host = element.querySelector('.fx-host');
    if (!effect || !host) { element.dataset.fxReady = 'none'; continue; }
    let config = {};
    try { config = JSON.parse(element.dataset.fxConfig || '{}'); } catch { /* use defaults */ }
    element.__fx = createStage(host, config, effect) ?? { dispose() {} };
  }
}

export function unmountFx(element) {
  element?.__fx?.dispose();
  if (element) element.__fx = null;
}
