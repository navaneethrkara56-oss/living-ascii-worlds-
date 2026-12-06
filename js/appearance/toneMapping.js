/**
 * Living ASCII Worlds — Appearance Engine: Tone Mapping
 * Perceptual luminance, gamma correction, midtone contrast, and saturation control.
 */
(function (global) {
  'use strict';

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const clamp255 = (v) => (v < 0 ? 0 : v > 255 ? 255 : (v + 0.5) | 0);

  function luminance(r, g, b) {
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  }

  /**
   * Applies perceptual tone mapping (gamma, floor, contrast, saturation)
   * while preserving source hue relationships. Writes [r, g, b, lum] into `out`.
   */
  function applyTone(r, g, b, opts, out) {
    const gamma = opts.gamma ?? 0.78;
    const floor = opts.floor ?? 0.03;
    const contrast = opts.contrast ?? 1.08;
    const sat = opts.sat ?? 1.08;

    let rn = r / 255;
    let gn = g / 255;
    let bn = b / 255;

    const lumRaw = 0.2126 * rn + 0.7152 * gn + 0.0722 * bn;
    // Tone-mapped luminance with shadow floor and highlight preservation
    let lumTone = floor + (1 - floor) * Math.pow(clamp01(lumRaw), gamma);
    lumTone = clamp01((lumTone - 0.5) * contrast + 0.5);

    const scale = lumRaw > 0.001 ? lumTone / lumRaw : 1;
    rn = clamp01(rn * scale);
    gn = clamp01(gn * scale);
    bn = clamp01(bn * scale);

    // Saturation adjustment around perceptual luminance
    if (sat !== 1) {
      rn = clamp01(lumTone + (rn - lumTone) * sat);
      gn = clamp01(lumTone + (gn - lumTone) * sat);
      bn = clamp01(lumTone + (bn - lumTone) * sat);
    }

    out[0] = clamp255(rn * 255);
    out[1] = clamp255(gn * 255);
    out[2] = clamp255(bn * 255);
    out[3] = lumTone;
    return out;
  }

  global.LivingASCII = global.LivingASCII || {};
  global.LivingASCII.Appearance = global.LivingASCII.Appearance || {};
  global.LivingASCII.Appearance.ToneMapping = {
    luminance,
    applyTone
  };
})(window);
