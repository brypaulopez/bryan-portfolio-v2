# Hero configuration

Set `productionHero` in `src/hero/default.ts` to `a` (Cinematic Glass), `b` (Editorial Engineering) or `c` (Immersive PRISM). Rebuild after changing this default.

For local comparisons, run `npm run dev` and append `?hero=a`, `?hero=b` or `?hero=c` to the portfolio base URL. Vite removes the query lookup in production builds, including `npm run preview`.

The three compositions share a single WebGL program and one canvas. The browser requests the active poster from `public/hero/`. The poster also provides a fallback when WebGL is unavailable. Reduced motion disables camera movement and pinning.

The v1.1 Glass horizontal lockup and transparent symbol are exported copies. Font licenses are bundled in `public/brand/`. Project images 0–6 are captures of the original V1 illustrations. Image 7 and portfolio.jpg show the V1 website itself.
