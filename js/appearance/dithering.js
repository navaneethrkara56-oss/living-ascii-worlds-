/**
 * Living ASCII Worlds — Appearance Engine: Ordered Dithering
 * 4x4 Bayer matrix ordered dithering with edge-aware attenuation.
 */
(function (global) {
  'use strict';

  const BAYER_4 = [
    -0.46875,  0.03125, -0.34375,  0.15625,
     0.28125, -0.21875,  0.40625, -0.09375,
    -0.28125,  0.21875, -0.40625,  0.09375,
     0.46875, -0.03125,  0.34375, -0.15625
  ];

  function bayer4(x, y) {
    return BAYER_4[((y & 3) << 2) | (x & 3)];
  }

  function applyDither(r, g, b, x, y, strength, edgeAttenuation) {
    const bVal = BAYER_4[((y & 3) << 2) | (x & 3)];
    const off = bVal * strength * (edgeAttenuation ?? 1);
    const dr = r + off;
    const dg = g + off;
    const db = b + off;
    return [
      dr < 0 ? 0 : dr > 255 ? 255 : (dr + 0.5) | 0,
      dg < 0 ? 0 : dg > 255 ? 255 : (dg + 0.5) | 0,
      db < 0 ? 0 : db > 255 ? 255 : (db + 0.5) | 0
    ];
  }

  global.LivingASCII = global.LivingASCII || {};
  global.LivingASCII.Appearance = global.LivingASCII.Appearance || {};
  global.LivingASCII.Appearance.Dithering = {
    BAYER_4,
    bayer4,
    applyDither
  };
})(window);
