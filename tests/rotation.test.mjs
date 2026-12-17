import test from "node:test";
import assert from "node:assert/strict";
import { chooseDesign } from "../src/rotation.mjs";
import { designs } from "../src/designs.mjs";

const ids = designs.map((d) => d.id);
const favorites = "01 02 04 08 10 11 13 14 15 17 19 20 22 23 25".split(" ");
const others = "03 05 06 07 12 16 18 21 26 27 28 29 30 31 32 33 34 35".split(" ");

test("stable design IDs exclude 09 and 24 and have no duplicates", () => {
  assert.deepEqual(ids, [...favorites, ...others].sort());
  for (const { name, art } of designs) assert.ok(art.length > 0, name);
});

test("each favorite gets five tickets and every other design gets one", () => {
  const wins = new Map();
  for (let i = 0; i < 93; i++) {
    const id = chooseDesign(ids, () => (i + 0.5) / 93);
    wins.set(id, (wins.get(id) ?? 0) + 1);
  }
  for (const id of favorites) assert.equal(wins.get(id), 5, id);
  for (const id of others) assert.equal(wins.get(id), 1, id);
});

test("a fresh draw uses both ends of the interval and allows repeats", () => {
  const samples = [0, 0, 1 - Number.EPSILON];
  assert.deepEqual(
    Array.from({ length: 3 }, () => chooseDesign(ids, () => samples.shift())),
    ["01", "01", "35"],
  );
});
