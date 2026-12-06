# Living ASCII Worlds

Two continuously animated environmental ASCII artworks rendered in real time using HTML5 Canvas 2D and Vanilla JavaScript.

## Artworks

- **I. The City Window** (`scenes/city.html`) — A fixed side-facing bedroom overlooking a city skyline, transitioning continuously through Morning, Noon, Evening, and Night (~3.5-minute loop).
- **II. The Waterfall** (`scenes/waterfall.html`) — A mountain waterfall, cliffs, trees, and foreground lake transitioning gradually through Spring, Summer, Autumn, and Winter (~4.5-minute loop).

## Technology Stack

- HTML5, CSS3, Vanilla JavaScript
- Canvas 2D API (shared responsive character-grid renderer with dirty-cell diffing and visibility-aware 15 FPS scheduling)
- Zero external dependencies; works offline once loaded

## Running Locally

Open `index.html` directly in any modern browser, or serve the directory with any static HTTP server:

```bash
# Example using Python
python -m http.server 8080
```

Then visit `http://localhost:8080`.

## Project Structure

```text
living-ascii-worlds/
  index.html
  scenes/
    city.html
    waterfall.html
  css/
    style.css
  js/
    renderer.js
    city.js
    waterfall.js
    app.js
  .github/
    workflows/
      pages.yml
  README.md
  LICENSE
  PROJECT_STATUS.md
  TECHNICAL_NOTES.md
```

## GitHub Pages Deployment

The included workflow `.github/workflows/pages.yml` validates required static files on every push to `main` and deploys the site to GitHub Pages using `actions/deploy-pages`.

1. Push the repository to GitHub as `living-ascii-worlds`.
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. The workflow automatically validates and publishes the site.

## License

MIT License — see [LICENSE](LICENSE). Uses system monospace fonts with no third-party bundled assets.
