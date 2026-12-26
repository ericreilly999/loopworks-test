import { createServer, type IncomingMessage, type Server } from "node:http";
import { InvalidInput, TaskList } from "./tasks.ts";

const MAX_BODY_BYTES = 10_000;

interface Reply {
  status: number;
  body?: unknown;
}

export function createApp(tasks = new TaskList()): Server {
  return createServer(async (request, response) => {
    let reply: Reply;
    try {
      reply = await handle(tasks, request);
    } catch (error) {
      reply =
        error instanceof InvalidInput
          ? { status: 400, body: { error: error.message } }
          : { status: 500, body: { error: "internal error" } };
    }
    const text = reply.body === undefined ? undefined : JSON.stringify(reply.body);
    response.writeHead(reply.status, text === undefined ? {} : { "content-type": "application/json" });
    response.end(text);
  });
}

async function handle(tasks: TaskList, request: IncomingMessage): Promise<Reply> {
  const { pathname } = new URL(request.url ?? "/", "http://localhost");
  if (pathname === "/tasks") {
    if (request.method === "GET") return { status: 200, body: { tasks: tasks.list() } };
    if (request.method === "POST") {
      const input = await readJson(request);
      return { status: 201, body: tasks.add(input["title"]) };
    }
    return { status: 405, body: { error: "method not allowed" } };
  }

  const [, idText, action] = /^\/tasks\/(\d+)(\/complete)?$/.exec(pathname) ?? [];
  if (idText === undefined) return notFound;
  const id = Number(idText);
  if (action !== undefined && request.method === "POST") {
    const task = tasks.complete(id);
    return task ? { status: 200, body: task } : notFound;
  }
  if (action === undefined && request.method === "DELETE") {
    return tasks.remove(id) ? { status: 204 } : notFound;
  }
  return { status: 405, body: { error: "method not allowed" } };
}

const notFound: Reply = { status: 404, body: { error: "not found" } };

async function readJson(request: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request as AsyncIterable<Buffer>) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new InvalidInput("the body is too large");
    chunks.push(chunk);
  }
  let value: unknown;
  try {
    value = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new InvalidInput("the body must be JSON");
  }
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new InvalidInput("the body must be a JSON object");
  }
  return value as Record<string, unknown>;
}
