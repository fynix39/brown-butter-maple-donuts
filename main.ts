// Brown-Butter Maple Donuts — entry program.
// Writes one donut recipe to /output/entry.txt. No input, no
// dependencies, no network: every run emits identical bytes.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// The recipe is assembled from named sections so each part can be
// checked on its own before joining: the title with its yield, the
// dough ingredients, the three method steps, and the glaze. Order
// here is the order a beginner cooks in.
const SECTIONS = [
  { name: "title", text: "Brown-Butter Maple Donuts (makes 8)" },
  {
    name: "dough",
    text:
      "Dough: 250g all-purpose flour, 30g sugar, 5g instant yeast, 4g salt, " +
      "1/4 tsp nutmeg, 120ml milk, 1 egg (50g), 40g soft butter.",
  },
  {
    name: "mix",
    text:
      "1. Warm milk to 35-38°C (warm, not hot, or it kills yeast). Whisk in " +
      "egg. Mix dry ingredients; add milk mixture, knead 5 min. Add butter " +
      "in 3 additions, knead 6-8 min until smooth, elastic, tacky.",
  },
  {
    name: "proof",
    text:
      "2. Cover, rise 60 min until doubled. Roll on floured surface to 1.2cm " +
      "thick; cut 8 rings with 8cm cutter (3cm hole), re-roll scraps once. " +
      "Cover, proof 30 min until puffy; a poked dent should spring back slowly.",
  },
  {
    name: "fry",
    text:
      "3. Heat 5cm neutral oil to 170-175°C. Fry 3-4 at a time (do not crowd; " +
      "reheat oil between batches), 60-90 sec per side, until deep golden. " +
      "Drain on rack 2 min.",
  },
  {
    name: "glaze",
    text:
      "Glaze: brown 30g butter 3-4 min until golden and nutty; whisk with " +
      "120g icing sugar, 45ml maple syrup, 15ml milk, 1 tsp vanilla, pinch " +
      "salt (add up to 15ml more milk if too thick to pour). Dip warm " +
      "donuts, let set 10 min.",
  },
] as const;

const RECIPE = SECTIONS.map((section) => section.text).join("\n");

const GATE_MIN = 1;
const GATE_MAX = 1000;

function assertRecipe(text: string): number {
  const length = [...text].length;
  if (length < GATE_MIN || length > GATE_MAX) {
    throw new Error(
      `recipe must be ${GATE_MIN}-${GATE_MAX} characters, got ${length}`,
    );
  }
  if (text.trim() === "" || text !== text.trim()) {
    throw new Error("recipe must not be blank or carry edge whitespace");
  }
  // Every section must survive assembly, in order, exactly once.
  let cursor = 0;
  for (const section of SECTIONS) {
    const at = text.indexOf(section.text, cursor);
    if (at < 0) {
      throw new Error(`recipe is missing its ${section.name} section`);
    }
    cursor = at + section.text.length;
  }
  // The amounts, temperatures and times a beginner cannot guess:
  // dropping any of them would gut the entry.
  for (const required of [
    "250g all-purpose flour",
    "5g instant yeast",
    "120ml milk",
    "35-38°C",
    "rise 60 min until doubled",
    "proof 30 min until puffy",
    "170-175°C",
    "60-90 sec per side",
    "120g icing sugar",
    "45ml maple syrup",
  ]) {
    if (!text.includes(required)) {
      throw new Error(`recipe must keep "${required}"`);
    }
  }
  return length;
}

const target = `${process.env.OUTPUT_DIR ?? "/output"}/entry.txt`;
const length = assertRecipe(RECIPE);
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, RECIPE, "utf8");
console.log(`entry.txt written (${length} characters)`);
