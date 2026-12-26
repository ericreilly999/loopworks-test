export interface Task {
  id: number;
  title: string;
  done: boolean;
}

/** What the caller sent is not usable. The message is safe to show. */
export class InvalidInput extends Error {}

export const MAX_TITLE = 100;

export class TaskList {
  private readonly tasks = new Map<number, Task>();
  private nextId = 1;

  add(title: unknown): Task {
    const task: Task = { id: this.nextId, title: readTitle(title), done: false };
    this.nextId += 1;
    this.tasks.set(task.id, task);
    return { ...task };
  }

  /** In the order in which they were added. */
  list(): Task[] {
    return [...this.tasks.values()].map((task) => ({ ...task }));
  }

  /** Undefined when there is no such task. Completing one twice changes nothing. */
  complete(id: number): Task | undefined {
    const task = this.tasks.get(id);
    if (!task) return undefined;
    task.done = true;
    return { ...task };
  }

  /** False when there is no such task. */
  remove(id: number): boolean {
    return this.tasks.delete(id);
  }
}

function readTitle(title: unknown): string {
  if (typeof title !== "string") throw new InvalidInput("title must be text");
  const trimmed = title.trim();
  if (trimmed === "") throw new InvalidInput("title is required");
  if (trimmed.length > MAX_TITLE) {
    throw new InvalidInput(`title can have at most ${MAX_TITLE} characters`);
  }
  return trimmed;
}
