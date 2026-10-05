import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

test("the landing page exposes its core accessible structure", () => {
  assert.match(html, /<html[^>]+lang=["'](?:es|en)/i);
  assert.match(html, /<title>[^<]*EnergyCore[^<]*<\/title>/i);
  assert.match(html, /<main[\s>]/i);
  assert.match(html, /<h1[\s>]/i);
});

test("the landing page includes a route to the EnergyCore application", () => {
  assert.match(html, /(?:Try|Probar) EnergyCore/i);
  assert.match(html, /script\.js/i);
});
