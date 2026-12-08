import fs from "node:fs";
import assert from "node:assert/strict";
const url = "http://127.0.0.1:5188/api/health";
const health = async () => {
  try {
    return await (await fetch(url)).json();
  } catch {
    return null;
  }
};
const before = await health(),
  file = new URL("../server/index.js", import.meta.url),
  original = fs.readFileSync(file);
assert.ok(before?.instanceId);
try {
  fs.appendFileSync(file, "\n// Automatic restart verification\n");
  let after;
  for (let i = 0; i < 100; i++) {
    await new Promise((r) => setTimeout(r, 100));
    after = await health();
    if (after?.instanceId && after.instanceId !== before.instanceId) break;
  }
  assert.ok(after?.instanceId && after.instanceId !== before.instanceId);
  assert.equal(after.runtime, "node");
  console.log("Node automatic backend restart passed");
} finally {
  fs.writeFileSync(file, original);
}
