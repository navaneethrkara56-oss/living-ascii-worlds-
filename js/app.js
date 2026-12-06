/**
 * Living ASCII Worlds — Gallery Homepage Controller
 * Initializes reduced-resolution live previews for both artworks.
 */
(function () {
  'use strict';

  const { createCityScene, createWaterfallScene } = window.LivingASCII;

  const cityCanvas = document.getElementById('preview-city');
  const waterfallCanvas = document.getElementById('preview-waterfall');

  if (cityCanvas && createCityScene) {
    const cityPreview = createCityScene(cityCanvas, {
      targetCols: 100,
      minCols: 60,
      maxCols: 110,
      fps: 10,
      timeOffset: 105 // Start preview near atmospheric evening/dusk transition
    });
    cityPreview.start();
  }

  if (waterfallCanvas && createWaterfallScene) {
    const waterfallPreview = createWaterfallScene(waterfallCanvas, {
      targetCols: 100,
      minCols: 60,
      maxCols: 110,
      fps: 10,
      timeOffset: 0
    });
    waterfallPreview.start();
  }
})();
