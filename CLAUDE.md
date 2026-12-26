# Conventions

- TypeScript that Node.js runs as it is: no build step, so no `enum`, `namespace` or parameter properties. Imports name the `.ts` file.
- `src/tasks.ts` holds the rules and knows nothing of HTTP. `src/server.ts` turns requests into calls of it.
- No packages at run time. Ask for one in the pull request instead of adding it.
- Every change of behaviour comes with a test in `test/`, written with `node:test` and `node:assert/strict`. Tests use no network but
  127.0.0.1, no fixed port and no waiting for time to pass.
- Errors that a caller can mend are `InvalidInput` with a message that is safe to show. The API answers them with 400.
- When a request or an answer changes, change the table in `README.md` too.
- Before you finish, run `npm ci`, `npm run typecheck` and `npm test`.
