# Bryan Lopez — PRISM Portfolio V2

A separate React, TypeScript and Vite portfolio for GitHub Pages. The original project remains at https://github.com/brypaulopez/bryan-dev and its site at https://brypaulopez.github.io/bryan-dev/portfolio.

## Local development

```sh
npm ci
npm run dev
npm run build
```

The Vite base is `/bryan-portfolio-v2/`. GitHub Pages must be configured to use GitHub Actions. The workflow builds on pushes to `main` and deploys with Pages-specific permissions.

## Content and assets

Project descriptions are based on the original portfolio's `PortfolioContent.tsx` at commit `3344261ac21fa84c71fde1fdbb47ac0d0b2e2216`. The original project includes seven projects, and V1 is an eighth case study. Its project visuals are CSS illustrations; no actual project screenshot files were found in that repository. V2 uses labeled illustrations pending appropriate images and galleries. Do not add operational screenshots without permission. Clibase Revamp status is not independently confirmed.

The resume was supplied by Bryan, confirmed as current, and matches the original public resume byte for byte. It includes contact information and will be public wherever the site is deployed. The resume predates his freelance period; the site describes that period only in general terms. The PRISM symbol is from the supplied local PRISM v1.1 brand library. PDF.js 5.6.205 is included under `public/pdfjs` with its Apache 2.0 license.

## Known limitations

Actual project image galleries, including a screenshot of the V1 portfolio, are not yet included. The supplied reference contains example projects for which verified portfolio details and publication-ready assets were not found. No outcomes or metrics are asserted without evidence. The PDF viewer offers a direct PDF link for assistive technology; its canvas does not provide selectable text. Mobile and desktop browser checks covered representative paths, not a complete accessibility audit.
