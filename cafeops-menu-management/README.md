# CafeOps Menu Management

Web app for managing CafeOps menus and dishes. Built with Vite + React 19 +
TypeScript, using [Material Web](https://github.com/material-components/material-web)
(`@material/web`) for components, themed with the CafeOps GM3 Figma kit.

It has the **recipe page** (the dish page CafeOps builds from an imported
recipe), the design system, and a design-system specimen at `#/specimen`.

## Recipe page

Simulates "a user uploads a recipe-book spreadsheet → CafeOps imports each
tab onto a dish page, adding its **CafeOps enrichment**". Desktop only, page
max 1280px.

- **Settings panel (left):** recipe picker (all 172 recipes), *Show CafeOps
  enrichment* (off = the page as imported, before CafeOps adds its data),
  *Highlight content added by CafeOps*, discard edits, theme.
- **Kitchen tab:** ingredients (with live conversions and sub-recipe links), allergens and diet
  labels, procedure, yield and servings, notes, plating photo, recipe info.
- **Googler tab:** what diners see, allergens and diet (read-only), behind the
  scenes, diner thumbnail, dish-card previews.
- **Editing:** every value is editable in place: Enter commits, Esc reverts. Changes
  autosave (simulated) and deletions have Undo. Editing a CafeOps value makes it yours, so its
  marker goes away. Edits live in memory for the tab; nothing writes back to the sheet.
- **Sub-recipes:** links to other tabs open that recipe, and the back arrow returns.
  Links to other spreadsheets open in a new tab.

### MaitreG thumbnails and dish cards

The Googler tab's diner thumbnail and dish-card preview are MaitreG's own
components (`DishCardIcon`, `DishCard`, `DishCardMini`), copied into
`src/maitreg/` by `npm run sync:maitreg` (from `../../MaitreG`). Don't edit that
folder; change MaitreG and re-sync. MaitreG's theme tokens are scoped to the
`.maitreg` class, so the previews look as they do in the app without changing
the CafeOps kit.

- **Thumbnail:** one of MaitreG's 17 dish icons. CafeOps picks it from the
  enrichment's Primary Protein (Tofu → Tofu & Soy, Vegetables → Vegetable…),
  and you can change it.
- **Card size:** follows MaitreG's `cardKind` rules, read from the recipe card. A main,
  salad, soup or pizza gets the big card; a sub-recipe gets the mini card; one or two
  ingredients gets the mini card; anything else gets the regular card. Smaller sizes
  are shown too, as MaitreG uses them where space is short.

Behaviour follows the HTML prototype *cafeops-recipe-inline*, and the layout follows the
CafeOps Dashboard Figma frames (Kitchen 122:6810, Googler 166:1306).

### Data: importing the recipe book

```bash
node scripts/import-recipes.mjs "<path>/Recipe Book Asian.xlsx"
```

Writes `src/data/recipes.json` (shape: `src/recipes/types.ts`) and resized
plating photos to `public/recipe-photos/`.

- **Layouts:** tabs come in several layouts, so fields are found by their label
  ("Chef Created By:", "Procedure:", …) and the ingredient columns by their header text.
- **CafeOps enrichment:** the key/value block at **A100:B109** of every tab:
  Recipe, Ingredients, Allergens, Primary Protein, Cuisine, Flavor, Diet Label,
  Description, Sub-recipe, Prep Time.
- **Sub-recipe links:** read from the sheet XML, because exceljs drops links between tabs.

Where enrichment shows on the page:

| Enrichment key | Page |
|---|---|
| Description, Ingredients, Flavor | Googler › What diners see |
| Allergens | Kitchen › Standard allergens; Googler; dish cards |
| Diet Label | Kitchen and Googler › Diet labels (hidden if it conflicts with an allergen) |
| Cuisine, Primary Protein | Googler › Behind the scenes; thumbnail icon and label |
| Prep Time | Kitchen › Recipe info, as a plain sheet value (entered by hand; not marked or certified as CafeOps data) |
| Recipe, Sub-recipe | not shown (duplicate the title; Sub-recipe is always False) |

## Run

```bash
npm install
npm run dev
```

| Script | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Type-check + production build into `dist/` |
| `npm run tokens` | Regenerate the CSS tokens from `../design-tokens/figma-variables.json` |
| `npm run check:tokens` | Check every CSS token against the Figma export (545 values) |
| `npm run lint` | oxlint |
| `node scripts/import-recipes.mjs <xlsx>` | Re-import the recipe book |
| `npm run sync:maitreg` | Re-copy MaitreG's dish artwork and cards into `src/maitreg/` |

## Design system (`src/design-system/`)

Import it once, at the entry (`main.tsx` already does): `import './design-system'`.

| File | What | Edit? |
|---|---|---|
| `tokens.css` | Every kit token as a CSS custom property, light + dark | **Generated** |
| `typescale.css` | `.md-typescale-<role>-<size>` and `.md-typescale-emphasized-…` classes | **Generated** |
| `fonts.css` | Google Sans Flex `@font-face` (file shared with `../design-tokens`) | by hand |
| `base.css` | Page defaults (surface background, body type, focus ring) | by hand |
| `index.ts` | Loads the CSS and registers the Material Web components in use | by hand |
| `material-jsx.d.ts` | JSX types for those `md-*` tags | by hand |
| `useMdEvent.ts` | Hook for Material Web DOM events | by hand |
| `useTheme.ts` | System / light / dark switch | by hand |

### Tokens

Names come from the kit itself (each variable's description, e.g.
`Token: md.sys.color.primary`), so they're the names Material Web reads:

- Colour: `--md-sys-color-primary`, `--md-sys-color-surface-container-low`, … (48 roles)
- Palettes: `--md-ref-palette-primary40`, `--md-ref-palette-neutral-variant90`, … (239 tones)
- Type: `--md-sys-typescale-body-large-{font,size,line-height,weight,tracking}`,
  plus `--md-sys-typescale-emphasized-*` (30 roles)
- Shape: `--md-sys-shape-corner-{none,extra-small,small,medium,large,extra-large,full,…}`
- Spacing: `--md-sys-measurement-space25` … `space900` (2–72 px)
- State-layer opacities: `--md-sys-state-hover-state-layer-opacity`, …
- Elevation: `--cafeops-elevation-1` … `5`, which are `box-shadow` values from the kit's effect styles

Use tokens, never raw values: `color: var(--md-sys-color-on-surface-variant)`,
`border-radius: var(--md-sys-shape-corner-medium)`,
`<h2 className="md-typescale-title-large">`.

### Light and dark

Light is the default and dark follows the OS. `data-theme="light"` or
`"dark"` on `<html>` forces one; `useTheme()` sets it and remembers the choice.

### Material Web in React

- Add a component in two places: its import in `index.ts` and its tag in
  `material-jsx.d.ts`. Import per component, not `@material/web/all.js`.
- Element properties are JSX props: `<md-filter-chip label="Vegan" selected />`.
- React's `onChange` doesn't fire for these elements. Use the hook instead:

  ```tsx
  const ref = useMdEvent<MdSwitch>('change', (el) => setOn(el.selected));
  <md-switch ref={ref} selected={on} />
  ```

- Material Web is in maintenance mode, but stable. If it stops fitting, the
  tokens stay: they're plain CSS variables any component library can read.

### Updating from Figma

1. Re-export the kit (see `../design-tokens/README.md`).
2. `npm run tokens && npm run check:tokens`

## Fonts

The kit names Google Sans and Google Sans Text, which are proprietary.
Google Sans Flex (SIL OFL) replaces both. It's one 4.6 MB variable file; to cut
download size later, subset it to Latin and drop unused axes before production.
