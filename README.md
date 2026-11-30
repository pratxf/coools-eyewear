# Coools Eyewear

Coools is a sunglasses storefront with studio campaign imagery, four distinct frame styles, and scroll-driven motion. It’s built with Next.js, TypeScript, GSAP, and Lenis.

[Live storefront](https://coools.vercel.app/) · [Collection](https://coools.vercel.app/#collection) · [Lookbook](https://coools.vercel.app/#lookbook)

[![Coools storefront with a cobalt backdrop, a model in Afterimage sunglasses, and the collection button](docs/coools-home.webp)](https://coools.vercel.app/)

## What’s inside

- A once-per-tab wordmark intro that transitions into the layered hero, followed by a scroll-driven campaign gallery.
- An interactive frame finish preview, product cards with studio portraits, and a responsive parallax lookbook.
- Editorial product details and a shopping bag that persists in the browser. Checkout is a frontend preview.
- Motion that respects the visitor’s reduced-motion preference.

## Run locally

Use Node.js 20.9 or newer and npm.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000/) to view the storefront.

## Build and deploy

```sh
npm run build
npm run typecheck
```

Next.js exports the static site to `out/`. The repository’s `vercel.json` points Vercel at that directory. The storefront runs without server-side credentials or environment variables.

## Project layout

| Path | Contents |
| --- | --- |
| [`app/storefront.tsx`](app/storefront.tsx) | Storefront layout, navigation, product drawer, and shopping bag |
| [`app/catalog.ts`](app/catalog.ts) | Frame names, prices, finishes, and image references |
| [`app/motion.ts`](app/motion.ts) | Lenis setup, hero transitions, and scroll reveals |
| [`components/ui/beam-wordmark-footer.tsx`](components/ui/beam-wordmark-footer.tsx) | Animated wordmark footer |
| [`public/images/`](public/images/) | Product photography and campaign imagery |

## Credits

- Cormorant Garamond is bundled under the [SIL Open Font License](public/fonts/cormorant-garamond-license.txt).
- The campaign stack and Lookbook adapt the [card stack](https://skiper-ui.com/v1/skiper17) and [parallax gallery](https://skiper-ui.com/v1/skiper30) patterns from Skiper UI.
- The footer adapts the Beam Wordmark Footer component by [Kedhar](https://21st.dev/@kedhareswer).
