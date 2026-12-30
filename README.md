# Bundle Builder

A four-step security-system builder with a live review panel, built with React, TypeScript and Vite.

## Run it

Needs Node 20.19 or newer.

```sh
npm install
npm run dev      # http://localhost:5173
```

```sh
npm run build    # type-check and production build
npm run preview  # serve the build
npm test         # unit and integration tests
npm run lint     # ESLint
npm run format   # Prettier
```

## Project structure

```
public/              Product images and multi-color icons
src/
  main.tsx           Entry point
  app/               Page layout, state ownership and integration tests
  features/
    builder/         Accordion steps, product cards and color chips
    review/          Review panel, its rows and the checkout dialog
  components/        UI shared by both features
  state/             All bundle logic, with no React in it
    quantities.ts    Rules for reading and limiting quantities
    reducer.ts       Actions and state transitions
    selectors.ts     Step counts, review lines and totals
    storage.ts       Save and restore through localStorage
  data/              catalog.json and its typed export
  types/             Catalog and bundle types
  lib/               Formatting helpers
  styles/            Design tokens and global styles
  assets/fonts/      Bundled font and its license
```

`features` may import from `components`, `state`, `lib` and `types`, but not from each other. `@/` is an alias for `src/`. Each component has its own folder, holding the component and its styles.

Everything on the page is rendered from `src/data/catalog.json`; its fields are documented in `src/types/catalog.ts`. Only quantities, chosen colors and the open step are stored, so the cards and the review panel cannot drift apart. Saved data is versioned and checked against the catalog, so stale or corrupt data cannot break the page.

## Checks

GitHub Actions runs formatting, lint, tests and the build on every push. Unit tests cover the logic in `src/state` and the contents of `catalog.json`; the tests in `src/app` use the whole page as a shopper would. TypeScript 6 and ESLint 9 are the newest versions the lint plugins support.

## Decisions

**Pan v3 pricing.** The design shows $34.98 each on the card, but $47.98 for two in the review panel. The $187.89 total only adds up with the review price. The catalog therefore has an optional `bundlePrice`, which the review panel and totals use when present.

**Totals.** To match the design, the total includes the first month of the plan, and the struck-through total leaves out the waived shipping fee.

**Financing.** The design gives one figure ($19.19/mo) and no terms. The app scales the total by the same ratio (`financing.monthlyFactor`).

**Color names in the review panel.** The design shows no color on review lines. The color appears only when it is needed: for a color other than the first, or when several colors of one product are in the bundle.

**Minus button at 1.** The design mutes the card's minus button at a quantity of 1. It looks that way here but still works, so an item can be removed from its card.

**Saving.** Only clicking "Save my system for later" saves. Later changes are not kept until it is clicked again.

**Layouts.** The Figma file has a two-column desktop frame, a stacked wide frame and a mobile frame. The two-column layout is used from 1200px, the stacked one below that, and the mobile one below 700px. On mobile, step 1 starts open as the brief asks, although the mobile frame shows the steps collapsed.

## Known gaps

- **Font:** the design uses Gilroy and TT Norms Pro, which are commercial. The app uses Gilroy if it is installed and otherwise falls back to Outfit (SIL OFL, bundled), scaled to match Gilroy's text widths. Letter shapes differ slightly.
- **Steps 2 to 4:** the design shows them only collapsed. They reuse the camera card with the products from the review panel, and their descriptions are placeholder copy.
- **Color images:** the Cam v4 and Cam Pan v3 only have small swatches for their other colors, so their card image does not change with the color. The Floodlight and Battery Cam Pro images do.
- **Links:** "Learn More" links go to the Wyze home page.
- **Checkout:** opens a confirmation dialog only.
- **Backend:** the optional API was not built; the catalog is a local JSON file.
