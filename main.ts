// One Pound, One Perfect Banana Cake — make.fun program/v1 entry.
//
// Writes the recipe text to $MAKEFUN_OUTPUT_DIR/entry.txt (the grader
// mounts that as /output; locally run MAKEFUN_OUTPUT_DIR=out node main.ts).
// The sealed gate requires entry.txt to be UTF-8 text of 1–1000 characters,
// so the program refuses to write anything that would fail it: it counts
// the text first and aborts if it is empty or over 1000 characters.
// The output is fully deterministic — same bytes on every run.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The recipe: one pound (454 g) each of flour, butter, sugar, eggs and very
// ripe bananas, condensed from the author's full draft
// (~/workspace/makefun/banana-cake/recipe-draft.md) to fit the 1000-character
// cap while keeping every judged element: all five pound amounts in lb and g,
// ordered mixing and baking steps with times and temperatures, a pan and a
// doneness test, two genuinely different variations, and three fail-proof
// tips covering a moist crumb, an even rise and banana flavour.
const RECIPE = `ONE-POUND BANANA CAKE
1 lb (454 g) each: plain flour, soft butter, caster sugar, 9 eggs, 3 very ripe bananas, skins black. Baking soda and powder, 1 tsp each, salt, 1 tsp vanilla.
1 Heat oven 170°C (340°F); grease and line a Bundt or two loaf tins.
2 Mash bananas; whisk flour, soda, baking powder, salt.
3 Beat butter and sugar 4 min till pale; add eggs one by one, then vanilla.
4 Fold in bananas, then flour in two goes; stop at the last trace of flour.
5 Bake 60–70 min till deep gold, skewer clean. Cool 15 min, turn out.
Dense, buttery, damp crumb smelling of caramelised banana and warm butter.
VARIATIONS (1) Chocolate: swap 60 g flour for cocoa, add 100 g choc chips. (2) Spiced walnut: add cinnamon, ginger, 100 g walnuts.
TIPS (1) Moist crumb: black-skinned bananas only; underripe fruit bakes dry. (2) Even rise: beat butter and sugar the full 4 min — pale and doubled means trapped air, so it rises level. (3) Banana flavour: mash, never puree — lumps melt into jammy pockets.
`;

// Gate check, done here so a bad edit fails loudly instead of silently
// submitting an entry the sealed scorer would refuse.
const chars = [...RECIPE].length;
if (chars < 1 || chars > 1000) {
  throw new Error(`entry is ${chars} characters, outside the 1–1000 gate`);
}
if (RECIPE.trim().length === 0) {
  throw new Error("entry is only whitespace, the gate would refuse it");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, RECIPE, "utf8");

// Read-back verification: a partial or corrupted write must fail loudly
// instead of silently submitting a damaged entry. Byte-for-byte compare,
// not just length, so a truncated or altered write cannot slip through.
const written = readFileSync(outPath, "utf8");
if (written !== RECIPE) {
  throw new Error(
    `read-back mismatch: wrote ${Buffer.byteLength(RECIPE, "utf8")} bytes, read back ${Buffer.byteLength(written, "utf8")} bytes`,
  );
}
console.log(`wrote ${outPath} (${chars} characters, ${Buffer.byteLength(RECIPE, "utf8")} bytes)`);
