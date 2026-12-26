import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { InvalidInput, MAX_TITLE, TaskList } from "../src/tasks.ts";

describe("TaskList", () => {
  it("adds tasks that are not done, and lists them in order", () => {
    const tasks = new TaskList();
    tasks.add("Buy milk");
    tasks.add("  Call the plumber ");
    assert.deepEqual(tasks.list(), [
      { id: 1, title: "Buy milk", done: false },
      { id: 2, title: "Call the plumber", done: false },
    ]);
  });

  it("refuses a title that is missing, blank or too long", () => {
    const tasks = new TaskList();
    for (const title of [undefined, 7, "", "   ", "x".repeat(MAX_TITLE + 1)]) {
      assert.throws(() => tasks.add(title), InvalidInput);
    }
    assert.equal(tasks.add("x".repeat(MAX_TITLE)).title.length, MAX_TITLE);
    assert.equal(tasks.list().length, 1);
  });

  it("completes a task, also twice", () => {
    const tasks = new TaskList();
    const { id } = tasks.add("Buy milk");
    assert.equal(tasks.complete(id)?.done, true);
    assert.equal(tasks.complete(id)?.done, true);
    assert.equal(tasks.complete(99), undefined);
  });

  it("removes a task and never gives its id to another one", () => {
    const tasks = new TaskList();
    const { id } = tasks.add("Buy milk");
    assert.equal(tasks.remove(id), true);
    assert.equal(tasks.remove(id), false);
    assert.equal(tasks.add("Call the plumber").id, id + 1);
  });

  it("hands out copies, so a caller cannot change the list", () => {
    const tasks = new TaskList();
    tasks.add("Buy milk").title = "changed";
    assert.equal(tasks.list()[0]?.title, "Buy milk");
  });
});
