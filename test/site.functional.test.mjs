import assert from "node:assert/strict";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(new URL("../index.html", import.meta.url)));
const contentTypes = new Map([
  [".html", "text/html"],
  [".css", "text/css"],
  [".js", "text/javascript"],
]);

test("the deployed static contract serves the application shell", async (context) => {
  const server = createServer(async (request, response) => {
    const requested = request.url === "/" ? "index.html" : request.url.slice(1);
    const file = path.join(root, requested);
    try {
      await stat(file);
      response.writeHead(200, {
        "content-type": contentTypes.get(path.extname(file)) ?? "application/octet-stream",
      });
      createReadStream(file).pipe(response);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  context.after(() => server.close());

  const address = server.address();
  const baseUrl = "http://127.0.0.1:" + address.port;
  const [page, styles, script] = await Promise.all([
    fetch(baseUrl + "/"),
    fetch(baseUrl + "/styles.css"),
    fetch(baseUrl + "/script.js"),
  ]);

  assert.equal(page.status, 200);
  assert.equal(styles.status, 200);
  assert.equal(script.status, 200);
  assert.match(await page.text(), /EnergyCore/i);
  assert.ok((await styles.text()).length > 1000);
  assert.ok((await script.text()).length > 1000);
});
