/**
 * Living ASCII Worlds — Appearance Engine: Palette & Tonal Quantization
 * Supports smooth tonal step quantization and palette-preserving colour mapping.
 */
(function (global) {
  'use strict';

  function quantizeChannel(v, steps) {
    if (!steps || steps >= 255) return v;
    const n = steps - 1;
    return Math.round((v / 255) * n) * (255 / n);
  }

  function quantizeRgb(r, g, b, steps) {
    if (!steps || steps >= 255) return (r << 16) | (g << 8) | b;
    const qr = quantizeChannel(r, steps) | 0;
    const qg = quantizeChannel(g, steps) | 0;
    const qb = quantizeChannel(b, steps) | 0;
    return (qr << 16) | (qg << 8) | qb;
  }

  global.LivingASCII = global.LivingASCII || {};
  global.LivingASCII.Appearance = global.LivingASCII.Appearance || {};
  global.LivingASCII.Appearance.PaletteTools = {
    quantizeChannel,
    quantizeRgb
  };
})(window);
