# Quick Menu

Landing page for Quick Menu, built from the Figma design. Live at https://qbm3.github.io/quickmenu/

It is a static page with no build step. To run it locally:

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Where to edit

- `index.html`: page sections and text
- `js/content.js`: client logos, countries, savings, staff notes and the demo menu
- `css/style.css`: styles (colours and fonts are at the top)
- `js/main.js`: animations and interactions, one block per section
- `assets/`: photos, logos, icons and fonts

Every push to `main` is published by GitHub Pages. Adding `#demo` to the address opens the demo menu, which is where the QR code in the demo points.

GSAP, ScrollTrigger and Lenis are in `js/vendor`. Onest and Zalando Sans are used under the SIL Open Font License (see `assets/fonts`).
