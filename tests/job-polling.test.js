import { test } from "node:test";
import assert from "node:assert/strict";
import { pollJob } from "../src/job-polling.js";

test("an interrupted service produces a reconnectable state instead of leaving a frozen 95 percent task", async () => {
  const updates = [],
    initial = { id: "job", status: "running", progress: 95 };
  let attempts = 0;
  const result = await pollJob({
    id: "job",
    initial,
    onUpdate: (job) => updates.push(job),
    request: async () => {
      attempts++;
      throw new TypeError("Failed to fetch");
    },
    wait: async () => {},
  });
  assert.equal(result, null);
  assert.equal(attempts, 3);
  assert.equal(updates.at(-1).status, "disconnected");
  assert.match(updates.at(-1).message, /任务状态未知/);
  const recovered = await pollJob({
    id: "job",
    initial: updates.at(-1),
    onUpdate: (job) => updates.push(job),
    request: async () => ({ id: "job", status: "completed", progress: 100 }),
  });
  assert.equal(recovered.status, "completed");
});

test("transient request failures recover and an obsolete poll never replaces a newer task", async () => {
  let attempt = 0,
    current = true;
  const updates = [];
  await pollJob({
    id: "job",
    onUpdate: (job) => updates.push(job),
    wait: async () => {},
    request: async () => {
      attempt++;
      if (attempt === 1) throw Error("network");
      return { id: "job", status: "completed", progress: 100 };
    },
  });
  assert.equal(attempt, 2);
  assert.equal(updates.at(-1).status, "completed");
  const count = updates.length;
  await pollJob({
    id: "obsolete",
    onUpdate: (job) => updates.push(job),
    isCurrent: () => current,
    request: async () => {
      current = false;
      return { status: "completed" };
    },
  });
  assert.equal(updates.length, count);
});
