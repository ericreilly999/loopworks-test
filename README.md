# loopworks-test

A test repository. It holds a small sample app, so that a tool that writes code can be tried on something real. Pull
requests here are opened and merged by that tool.

It is not a product. Please do not use it, and do not open issues or pull requests: nobody reads them.

## The sample app

A task list with an HTTP API. It keeps its tasks in memory and has no dependencies at run time. It needs Node.js 22.18 or later.

```sh
npm ci
npm test
npm run typecheck
npm start
```

| Request | Answer |
|---|---|
| `GET /tasks` | `200` and every task, in the order in which they were added |
| `POST /tasks` with `{"title": "Buy milk"}` | `201` and the new task |
| `POST /tasks/1/complete` | `200` and the task |
| `DELETE /tasks/1` | `204` |

An error is `{"error": "..."}` with status 400, 404 or 405.
