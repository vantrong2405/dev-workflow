// OKLCH <-> sRGB hex and WCAG contrast. Formulas: https://bottosson.github.io/posts/oklab/
const toLinear = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = c => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

export function parseOklch(value) {
  const match = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)/.exec(value);
  if (!match) throw new Error(`Expected an oklch() color, got ${value}`);
  return [Number(match[1]) / (match[2] ? 100 : 1), Number(match[3]), Number(match[4])];
}

function oklchToLinear([l, c, h]) {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ];
}

// Out-of-gamut colors keep lightness and hue and lose chroma until they fit sRGB.
export function oklchToHex([l, c, h]) {
  let rgb = oklchToLinear([l, c, h]);
  while (c > 0 && rgb.some(v => v < -1e-4 || v > 1 + 1e-4)) {
    c = Math.max(0, c - 0.002);
    rgb = oklchToLinear([l, c, h]);
  }
  return `#${rgb.map(v => Math.round(toGamma(Math.min(1, Math.max(0, v))) * 255).toString(16).padStart(2, '0')).join('')}`;
}

export function luminance(hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return undefined;
  const [r, g, b] = hex.slice(1).match(/../g).map(channel => toLinear(Number.parseInt(channel, 16) / 255));
  return r * 0.2126 + g * 0.7152 + b * 0.0722;
}

export function contrast(first, second) {
  const [a, b] = [luminance(first), luminance(second)];
  if (a === undefined || b === undefined) return undefined;
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export function hexToOklch(hex) {
  const [r, g, b] = hex.slice(1).match(/../g).map(channel => toLinear(Number.parseInt(channel, 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360];
}

// Reach 4.5:1 for every pair by moving lightness only. Hue and chroma stay as designed.
// A tinted surface (rail-active, accent-soft) moves first, then the text role away from its
// background, then the text role the other way. on-accent/accent moves the accent.
// Takes {role: hex} and returns the fitted hex colors plus a log of each change.
export function fitContrast(colors, pairs) {
  const lch = Object.fromEntries(Object.entries(colors).map(([role, hex]) => [role, hexToOklch(hex)]));
  const out = { ...colors };
  const adjusted = [];
  const hexOf = role => out[role];
  for (let pass = 0; pass < 3; pass++) {
    for (const [foreground, background] of pairs) {
      if (!(foreground in lch) || !(background in lch)) continue;
      const passes = () => contrast(hexOf(foreground), hexOf(background)) >= 4.5;
      if (passes()) continue;
      const primary = foreground === 'on-accent' ? 'accent' : foreground;
      const other = primary === foreground ? background : foreground;
      const tinted = ['rail-active', 'accent-soft'].includes(other);
      const attempts = [...(tinted ? [[other, primary, 1]] : []), [primary, other, 1], [primary, other, -1]];
      const saved = { lch: structuredClone(lch), out: { ...out } };
      for (const [move, fixed, sign] of attempts) {
        Object.assign(lch, structuredClone(saved.lch));
        Object.assign(out, saved.out);
        const step = (lch[move][0] <= lch[fixed][0] ? -0.005 : 0.005) * sign;
        while (!passes() && lch[move][0] + step >= 0 && lch[move][0] + step <= 1) {
          lch[move] = [lch[move][0] + step, lch[move][1], lch[move][2]];
          out[move] = oklchToHex(lch[move]);
        }
        if (passes()) {
          if (out[move] !== saved.out[move]) adjusted.push(`${move} ${saved.out[move]}→${out[move]} (vs ${fixed})`);
          break;
        }
      }
    }
  }
  return { colors: out, adjusted };
}
