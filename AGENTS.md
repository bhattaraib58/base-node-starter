# AGENTS.md

## Project conventions

- Use Node.js 24, Express 5, JavaScript and native ESM. Include `.js` on relative imports. Use npm and keep `package-lock.json` in sync.
- Follow the existing layer-based layout. Keep changes focused and reuse existing helpers before adding dependencies or abstractions.
- Follow ESLint, Prettier and existing JSDoc conventions. Leave a blank line before a return or response when another statement precedes it in the same block.
- Validate new environment settings in `src/config/env.js`, expose them through `src/config/index.js` and document them in `.env.example`. Never commit secrets.
- Use `req.log` or the shared Pino logger for request correlation. Keep credentials, raw request bodies and tokens out of logs.

## Adding or changing an API endpoint

1. Follow `src/routes/test.routes.js` for naming. Register the method and path in `src/routes/<feature>.routes.js`. Mount new routers in `src/routes/index.js`. The app applies `APP_BASE_PATH` once.
2. Define Joi schemas for the relevant `body`, `params` and `query` sections in `src/validations/<feature>.validation.js`. Apply `validate(schema)` before the controller and read converted input from `req.validated`.
3. Keep HTTP handling in controllers and reusable business logic in services. Return `{ data }` with optional `meta`. Throw `AppError` for expected failures and use client-safe 4xx messages. Express 5 forwards rejected handler promises to the central error handler.
4. **Update `src/config/openapi.js` in the same change.** Maintain the method, path, parameters, request body, success and error responses, and examples manually. Use `{id}` for Express `:id` and omit the base prefix. Remove obsolete operations when deleting routes.
5. Update `tests/integration/docs.test.js`. It checks the exact path list and currently assumes every path supports GET without arguments. Supply the correct method, concrete URL and input for other operations. Keep existing contract checks intact.

## Testing and verification

- **Unit tests** belong in `tests/unit/<feature>.test.js`. Import Vitest helpers explicitly. Test service logic, validation, defaults and boundary cases in isolation.
- **Integration tests** belong in `tests/integration/<feature>.test.js`. Use Supertest with `import app from '../../src/app.js'`. Importing `src/index.js` starts the server. See `tests/integration/api.test.js` for examples.
- Cover success and relevant failure paths for each endpoint. Assert status, response shape, validation details and meaningful headers. Add a regression test for bug fixes.
- Restore environment overrides, mocks and shared state after each test. Keep tests independent of execution order.
- Run a focused test with `npm test -- tests/integration/api.test.js`. Before submitting code, run `npm run lint` and `npm run test:coverage`. Report failures or skipped checks. Preserve coverage thresholds.

## Git workflow

- Work on one task at a time. Summarize changes and verification, propose a Conventional Commit message and wait for explicit approval before each commit.
- Inspect staged and unstaged changes. Commit only approved files and preserve unrelated work, including staged changes.
- Use the repository owner’s configured Git identity for all commits. Never add the assistant as author, committer or co-author, or include assistant attribution trailers.
