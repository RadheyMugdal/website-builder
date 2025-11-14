export type RgbaTuple = [number, number, number, number?];

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const channelToLinear = (value: number) => {
  const normalized = clamp(value, 0, 255) / 255;
  return normalized <= 0.04045
    ? normalized / 12.92
    : Math.pow((normalized + 0.055) / 1.055, 2.4);
};

export const rgbaToOklch = ([r, g, b, alpha = 1]: RgbaTuple) => {
  const rl = channelToLinear(r);
  const gl = channelToLinear(g);
  const bl = channelToLinear(b);

  const l_ = 0.4122214708 * rl + 0.5363325363 * gl + 0.0514459929 * bl;
  const m_ = 0.2119034982 * rl + 0.6806995451 * gl + 0.1073969566 * bl;
  const s_ = 0.0883024619 * rl + 0.2817188376 * gl + 0.6299787005 * bl;

  const l = Math.cbrt(l_);
  const m = Math.cbrt(m_);
  const s = Math.cbrt(s_);

  const L = clamp(0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 0, 1);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bComponent = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

  const C = Math.sqrt(a * a + bComponent * bComponent);
  const hRadians = Math.atan2(bComponent, a);
  const H = ((hRadians * 180) / Math.PI + 360) % 360;

  return {
    l: L,
    c: Math.max(0, C),
    h: Number.isFinite(H) ? H : 0,
    alpha: clamp(alpha, 0, 1),
  };
};

export const formatOklch = (rgba: RgbaTuple) => {
  const { l, c, h, alpha } = rgbaToOklch(rgba);
  const format = (value: number, fractionDigits = 4) =>
    Number.parseFloat(value.toFixed(fractionDigits));

  const components = [format(l, 4), format(c, 4), format(h, 2)];

  if (alpha < 1) {
    return `oklch(${components.join(" ")} / ${format(alpha, 2)})`;
  }

  return `oklch(${components.join(" ")})`;
};
