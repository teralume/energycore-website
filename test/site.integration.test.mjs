import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(new URL("../index.html", import.meta.url)));
const html = await readFile(path.join(root, "index.html"), "utf8");

test("HTML, CSS, JavaScript, and local assets are connected", async () => {
  assert.match(html, /href=["']styles\.css["']/i);
  assert.match(html, /src=["']script\.js["']/i);

  const references = [
    ...html.matchAll(/(?:src|href)=["']([^"'#?]+)["']/gi),
  ]
    .map((match) => match[1])
    .filter((value) => !/^(?:https?:|mailto:|tel:|javascript:)/i.test(value));

  assert.ok(references.length > 2);
  for (const reference of new Set(references)) {
    await access(path.join(root, reference.replace(/^\//, "")));
  }
});

test("JavaScript defines the destination application URL", async () => {
  const source = await readFile(path.join(root, "script.js"), "utf8");
  assert.match(source, /APP_URL/);
  assert.match(source, /\/iam\/login/);
});
