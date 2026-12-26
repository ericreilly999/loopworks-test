import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, describe, it } from "node:test";
import { createApp } from "../src/server.ts";

describe("the HTTP API", () => {
  let app: ReturnType<typeof createApp>;
  let base: string;

  beforeEach(async () => {
    app = createApp();
    await new Promise<void>((resolve) => app.listen(0, "127.0.0.1", resolve));
    base = `http://127.0.0.1:${(app.address() as AddressInfo).port}`;
  });
  afterEach(async () => {
    app.closeAllConnections();
    await new Promise((resolve) => app.close(resolve));
  });

  const post = (path: string, body?: string) => fetch(base + path, { method: "POST", body: body ?? null });
  const list = async () => (await fetch(`${base}/tasks`)).json();

  it("adds, completes and removes a task", async () => {
    const added = await post("/tasks", JSON.stringify({ title: "Buy milk" }));
    assert.equal(added.status, 201);
    assert.deepEqual(await added.json(), { id: 1, title: "Buy milk", done: false });

    const completed = await post("/tasks/1/complete");
    assert.equal(completed.status, 200);
    assert.deepEqual(await list(), { tasks: [{ id: 1, title: "Buy milk", done: true }] });

    assert.equal((await fetch(`${base}/tasks/1`, { method: "DELETE" })).status, 204);
    assert.deepEqual(await list(), { tasks: [] });
  });

  it("answers 400 to a body that it cannot use, and says why", async () => {
    for (const [body, error] of [
      ["{", "the body must be JSON"],
      ["[]", "the body must be a JSON object"],
      ["{}", "title must be text"],
      ['{"title":" "}', "title is required"],
      [JSON.stringify({ title: "x".repeat(20_000) }), "the body is too large"],
    ] as const) {
      const response = await post("/tasks", body);
      assert.equal(response.status, 400);
      assert.deepEqual(await response.json(), { error });
    }
    assert.deepEqual(await list(), { tasks: [] });
  });

  it("answers 404 to what is not there and 405 to a method it does not have", async () => {
    assert.equal((await fetch(`${base}/nothing`)).status, 404);
    assert.equal((await post("/tasks/7/complete")).status, 404);
    assert.equal((await fetch(`${base}/tasks/7`, { method: "DELETE" })).status, 404);
    assert.equal((await fetch(`${base}/tasks`, { method: "PUT" })).status, 405);
    assert.equal((await fetch(`${base}/tasks/7/complete`)).status, 405);
  });
});
