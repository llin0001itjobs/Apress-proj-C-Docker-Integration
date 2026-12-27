const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const { server } = require("../src/index.js");

test("GET / returns ok JSON", async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();

  try {
    const body = await new Promise((resolve, reject) => {
      http
        .get(`http://127.0.0.1:${port}/`, (res) => {
          assert.equal(res.statusCode, 200);
          let raw = "";
          res.on("data", (chunk) => (raw += chunk));
          res.on("end", () => resolve(raw));
        })
        .on("error", reject);
    });

    assert.deepEqual(JSON.parse(body), { status: "ok", path: "/" });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});