// Runs inside the rendered page (Playwright serializes this function, so it must stay self-contained).
// Marks every piece of text that came from the screen data with data-bind, repeated items with
// data-each / data-item, bars with data-progress and status badges with data-tone-from. The result is
// a page whose content is a function of its data: kit-runtime.js can refill it from any JSON.
//   data-bind="$.blocks.1.title"   absolute path from the screen data
//   data-bind="label"              path relative to the nearest data-item ("." is the item itself)
export function annotate(data) {
  const skip = new Set(['block', 'icon', 'tone', 'hue', 'kind', 'widths', 'amountTone', 'statusTones', 'children', 'shell']);
  const isIndex = segment => /^\d+$/.test(segment);
  const get = (object, path) => path.split('.').reduce((value, key) => (value == null ? value : value[key]), object);
  const flatten = (value, path, out) => {
    if (typeof value === 'string' || typeof value === 'number') out.push([path, String(value)]);
    else if (Array.isArray(value)) value.forEach((item, index) => flatten(item, `${path}.${index}`, out));
    else if (value && typeof value === 'object') for (const [key, item] of Object.entries(value)) if (!skip.has(key)) flatten(item, `${path}.${key}`, out);
  };

  const unbound = [];
  // 1. Text slots. Each block owns its own text nodes; a string is matched to the first unused data string equal to it.
  for (const wrapper of document.querySelectorAll('[data-block]')) {
    const blockPath = wrapper.dataset.block;
    const block = get(data, blockPath);
    if (!block || block.block === 'row') continue;
    const entries = [];
    flatten(block, `$.${blockPath}`, entries);
    const every = [...entries];
    const walker = document.createTreeWalker(wrapper, NodeFilter.SHOW_TEXT);
    const found = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const text = node.nodeValue.trim();
      if (!text || node.parentElement.closest('[data-block]') !== wrapper || node.parentElement.closest('svg, style, script')) continue;
      found.push([node, text]);
    }
    for (const [node, text] of found) {
      let at = entries.findIndex(([, value]) => value.trim() === text);
      let path;
      if (at >= 0) [path] = entries.splice(at, 1)[0];
      else {
        // The same label repeated on every row (an action button): reuse the one data string.
        at = every.findIndex(([, value]) => value.trim() === text);
        if (at < 0) { if (/[\p{L}\p{N}]/u.test(text)) unbound.push(`${blockPath}: ${text}`); continue; }
        path = every[at][0];
      }
      const parent = node.parentElement;
      if (parent.childNodes.length === 1 && !parent.hasAttribute('data-bind')) parent.setAttribute('data-bind', path);
      else {
        const span = document.createElement('span');
        span.setAttribute('data-bind', path);
        span.textContent = node.nodeValue;
        node.replaceWith(span);
      }
    }
    // Photos: an <img data-photo="set/name.webp"> is bound to the data string with the same value, so a refilled page swaps `src`.
    for (const img of wrapper.querySelectorAll('img[data-photo]')) {
      if (img.closest('[data-block]') !== wrapper) continue;
      const value = img.getAttribute('data-photo');
      let at = entries.findIndex(([, candidate]) => candidate === value);
      const path = at >= 0 ? entries.splice(at, 1)[0][0] : every.find(([, candidate]) => candidate === value)?.[0];
      if (path) img.setAttribute('data-bind', path);
    }
  }

  // 2. Repeated items. The outermost array under `base` becomes data-each; the elements holding each entry become data-item.
  const lowestCommonAncestor = elements => {
    let ancestor = elements[0];
    while (!elements.every(element => ancestor.contains(element))) ancestor = ancestor.parentElement;
    return ancestor;
  };
  const lists = (scope, base) => {
    const bound = [...scope.querySelectorAll('[data-bind]')].filter(element => {
      for (let parent = element.parentElement; parent && parent !== scope; parent = parent.parentElement) if (parent.hasAttribute('data-item')) return false;
      return true;
    });
    const groups = new Map();
    for (const element of bound) {
      const path = element.getAttribute('data-bind');
      if (base ? !path.startsWith(`${base}.`) : path.startsWith('$.')) continue;
      const segments = (base ? path.slice(base.length + 1) : path).split('.');
      const at = segments.findIndex(isIndex);
      if (at < 1) continue; // at 0 the scope itself is the array (cells of a row): positions, not a list
      const array = segments.slice(0, at).join('.');
      if (!groups.has(array)) groups.set(array, new Map());
      const byIndex = groups.get(array);
      const index = Number(segments[at]);
      byIndex.set(index, [...(byIndex.get(index) ?? []), element]);
    }
    for (const [array, byIndex] of groups) {
      const indexes = [...byIndex.keys()].sort((a, b) => a - b);
      if (indexes.length < 2) continue;
      const items = indexes.map(index => {
        const own = new Set(byIndex.get(index));
        let item = lowestCommonAncestor(byIndex.get(index));
        while (item.parentElement && item.parentElement !== scope && bound.every(other => own.has(other) || !item.parentElement.contains(other))) item = item.parentElement;
        return item;
      });
      const parent = items[0].parentElement;
      if (new Set(items).size !== items.length || items.some(item => item.parentElement !== parent)) continue;
      parent.setAttribute('data-each', base ? `${base}.${array}` : array);
      items.forEach((item, position) => {
        item.setAttribute('data-item', '');
        const prefix = `${base ? `${base}.` : ''}${array}.${indexes[position]}`;
        for (const element of byIndex.get(indexes[position])) {
          const path = element.getAttribute('data-bind');
          element.setAttribute('data-bind', path === prefix ? '.' : path.slice(prefix.length + 1));
        }
      });
      items.forEach(item => lists(item, ''));
    }
  };
  for (const wrapper of document.querySelectorAll('[data-block]')) {
    const block = get(data, wrapper.dataset.block);
    if (block && block.block !== 'row') lists(wrapper, `$.${wrapper.dataset.block}`);
  }

  // 3. Icons, hues and picture tones that vary per item: the item's own icon / hue / tone key.
  const kebab = name => name.replace(/([a-z])([A-Z0-9])/g, '$1-$2').toLowerCase();
  const iconNames = new Set();
  const collect = value => {
    if (Array.isArray(value)) value.forEach(collect);
    else if (value && typeof value === 'object') for (const [key, item] of Object.entries(value)) { if (key === 'icon' && typeof item === 'string') iconNames.add(kebab(item).replace(/-(\d)/, '$1')); else collect(item); }
  };
  collect(data);
  for (const item of document.querySelectorAll('[data-item]')) {
    const own = [...item.querySelectorAll('[data-bind]')].find(element => element.closest('[data-item]') === item) ?? (item.hasAttribute('data-bind') ? item : null);
    const path = own?.getAttribute('data-bind') ?? '';
    const prefix = path.startsWith('$.') || path === '.' || !path.includes('.') ? '' : path.slice(0, path.lastIndexOf('.') + 1);
    for (const svg of item.querySelectorAll('svg')) {
      if (svg.closest('[data-item]') !== item) continue;
      const name = [...svg.classList].find(token => token.startsWith('lucide-'))?.slice(7);
      if (name && iconNames.has(name)) svg.setAttribute('data-icon-from', `${prefix}icon`);
    }
    for (const element of [item, ...item.querySelectorAll('[data-hue]')]) if (element.hasAttribute('data-hue') && element.closest('[data-item]') === item) element.setAttribute('data-hue-from', `${prefix}hue`);
    for (const element of [item, ...item.querySelectorAll('[data-image]')]) if (element.hasAttribute('data-image') && element.closest('[data-item]') === item) element.setAttribute('data-image-from', `${prefix}tone`);
  }

  // 4. Bars, status badges and charts.
  for (const bar of document.querySelectorAll('.budget [data-slot="progress"]')) {
    const label = bar.closest('.budget').querySelector('[data-bind]');
    if (!label) continue;
    const path = label.getAttribute('data-bind');
    const prefix = path.slice(0, path.lastIndexOf('.') + 1);
    bar.setAttribute('data-progress', path === 'label' ? 'value|max' : `${prefix}value|${prefix}max`);
  }
  for (const wrapper of document.querySelectorAll('[data-block]')) {
    const block = get(data, wrapper.dataset.block);
    if (block?.block === 'table') for (const badge of wrapper.querySelectorAll('.status[data-tone]')) badge.setAttribute('data-tone-from', `$.${wrapper.dataset.block}.statusTones`);
    if (block?.block === 'chart') for (const chart of wrapper.querySelectorAll('[data-slot="chart"]')) chart.setAttribute('data-chart-data', `$.${wrapper.dataset.block}.data`);
  }
  return unbound;
}
