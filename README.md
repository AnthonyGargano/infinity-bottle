# Infinity bottle

A local ledger for an infinity bottle of bourbon, rye, and Tennessee whiskey. Record every pour that goes in and every drink that comes out. The app recomputes the proof and the blended mashbill of whatever is still in the bottle.

There is no account and no server. The ledger stays in the browser.

## What it tracks

Each addition stores:

- Bottle name and producer
- Style: bourbon, rye, Tennessee, or other
- Volume in fluid ounces
- Proof
- Mashbill: corn, rye, wheat, and malted barley
- When it went in
- An optional note
- Where the mashbill came from: distillery published, a reported estimate, typed in by you, or unknown

Each drink stores the volume poured out, when, and an optional note.

The bottle card shows the remaining volume, the volume-weighted proof, the blended mashbill, the style mix by remaining volume, and how much of each earlier pour is still in the bottle.

Default capacity is 25.4 fl oz, a 750 ml bottle. Presets are 12.7 fl oz (375 ml), 25.4 fl oz (750 ml), and 33.8 fl oz (1 L). Capacity can be set from just above 0 up to 500 fl oz.

## How the bottle is calculated

The ledger is replayed in date order. Entries typed later still land on the date you gave them. Two entries with the same timestamp keep the order they were entered.

An addition blends with whatever is already in the bottle. Proof and each grain are weighted by volume.

A drink is treated as a uniform mix. It removes the same fraction of every earlier pour. Proof and mashbill stay the same. Only the volume drops.

Example:

1. Add 4 oz of 100-proof bourbon at 75% corn, 10% rye, 15% malted barley.
2. Pour 1.5 oz. 2.5 oz remains, still 100 proof, same mashbill.
3. Add 2 oz of 110-proof rye at 0% corn, 95% rye, 5% malted barley. The bottle is 4.5 oz at about 104.4 proof.
4. Pour 1 oz. 3.5 oz remains. Proof and mashbill do not change.

Volumes are stored in fluid ounces:

| Bottle | Fluid ounces |
| --- | --- |
| 375 ml | 12.7 |
| 750 ml | 25.4 |
| 1 L | 33.8 |

The display also shows milliliters. 1 fl oz is 29.5735295625 ml.

Proof is US proof, twice the alcohol by volume. A value under 50 is rejected, because 45% alcohol is 90 proof. Proof must be between 50 and 200, or left blank.

A mashbill must add up to 100%, within 0.6, or be left entirely blank. A blank mashbill is allowed. That volume is left out of the grain average. A blank proof is left out of the proof average. The bottle card says how much of the remaining volume those blanks cover.

Style mix (bourbon, rye, Tennessee, other) is separate from the rye percentage in the mashbill.

## Mashbill catalog

Typing in **Find a bottle** searches about 115 bottles by name, producer, style, and alias. Each typed word only has to match the start of a word in the listing. A word of at least three letters can also match a catalog word with one letter left out, so `old grad` still finds Old Grand-Dad Bonded.

Arrow keys move through the suggestions. Enter chooses the highlighted bottle. Clicking a suggestion fills the name, producer, style, proof, and mashbill.

Filters: All, Has mashbill, Bourbon, Rye, Tennessee.

The catalog is honest about the source:

- **Distillery published.** The distillery has stated the recipe. The app fills it in.
- **Reported estimate.** A figure in circulation that the distillery has not confirmed. The app fills it in and labels it as reported. Buffalo Trace low-rye, higher-rye, and wheated bills are in this group, as is Bulleit bourbon.
- **Left blank.** The mashbill is unpublished, or the usual estimates disagree. Jim Beam family bottles are blank for that reason. So are several Wild Turkey ryes, Michter's, 1792, and Four Roses blends whose recipe ratio is not published.

You can change any filled-in number. If the percentages still match the listed bill, the pour keeps that source. If you change the bill, the pour is marked as entered by you.

Grain order in the catalog is corn, rye, wheat, malted barley. Where a recipe counts malted rye, those points are stored as rye and the note says so.

## Using the ledger

1. Name the bottle and set the capacity.
2. On **Add whiskey**, pick a catalog bottle or type one in. Enter the volume and the date, then add it.
3. On **Pour a drink**, enter how much came out.
4. Edit or delete a ledger row if a pour was entered wrong. Saving recalculates the bottle from the dates.

An addition is rejected if it would fill the bottle past its capacity at that point in the history. A drink is rejected if it is larger than what the bottle held on that date. Lowering the capacity under an earlier peak does not freeze later drinks. A new addition still has to fit in the capacity you set.

**Export** downloads `infinity-bottle.json`. **Import** replaces the current ledger after a confirmation if anything is already logged. Use export to back up the bottle or to move it to another browser. Clearing site data removes the ledger stored under `infinity-bottle-v1`.

Each browser has its own bottle. Opening the same site on another computer does not show this ledger.

## Run it locally

You need Node.js 22 or newer. The tests use Node's TypeScript stripping.

```bash
npm install
npm run dev
```

The dev server prints a local URL, usually `http://localhost:5173/`.

On Windows PowerShell, if `npm` is blocked because script execution is disabled, call the program directly:

```powershell
npm.cmd install
npm.cmd run dev
```

Other scripts:

```bash
npm test
npm run build
npm run preview
```

`npm test` runs the blend, capacity, and catalog checks in `test/blend.test.ts`.

`npm run build` typechecks the app and writes a static site to `dist/`. `npm run preview` serves that build.

## Host the built site

The production build is static files. Any static host can serve the `dist` folder, including Netlify, Cloudflare Pages, Vercel, or GitHub Pages.

```bash
npm run build
```

Upload `dist`, or point the host at that folder. The hosted page still keeps each visitor's ledger in that visitor's browser. Export and import are how a bottle moves between people or machines.

## Project layout

| Path | Role |
| --- | --- |
| `src/main.ts` | Page, forms, catalog search, export and import |
| `src/blend.ts` | Replay, proof, mashbill, capacity, and overdraw checks |
| `src/catalog.ts` | Bottle list and search |
| `src/storage.ts` | Browser storage and the JSON ledger format |
| `src/format.ts` | Display formatting and HTML escaping |
| `src/types.ts` | Ledger and mashbill types |
| `src/style.css` | Layout and theme |
| `test/blend.test.ts` | Blend math, capacity rules, and catalog checks |
| `index.html` | App shell |

## Ledger file

An export is JSON with `version` set to `1`, a `settings` object (`name`, `capacityOz`), and an `events` array. An addition has `type` `"add"`. A drink has `type` `"remove"`. Import rejects a file that does not match that shape.
