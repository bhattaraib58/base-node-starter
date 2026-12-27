# Base Node Starter

A JavaScript starter for Node.js 24 and Express 5.

## API conventions

Register feature routers in `src/routes/index.js`. Set `APP_BASE_PATH` to mount
all routes under one prefix. The default is `/`. With `APP_BASE_PATH=/api/v1`,
the sample collection is available at `GET /api/v1/test`.

Successful JSON responses put the resource or collection in `data`. Use
`meta` for optional information about the result. Errors use `error` with
a numeric HTTP code, a message, and optional validation details.

| Request (default prefix) | Status | Response                                                  |
| ------------------------ | ------ | --------------------------------------------------------- |
| `GET /`                  | 200    | `{"data":{"name":"base-node-starter","version":"0.0.1"}}` |
| `GET /test`              | 200    | `{"data":[],"meta":{"source":"Test"}}`                    |
| `GET /unknown`           | 404    | `{"error":{"code":404,"message":"Not Found"}}`            |

## Health checks

Both endpoints use `APP_BASE_PATH` and disable response caching.

- `GET /health` returns 200 when the process can respond.
- `GET /ready` returns 200 when the app accepts traffic. Shutdown marks the
  app unavailable before closing the listener. Requests that still reach
  this handler receive 503. New connections are refused once the listener closes.

The starter has no external dependencies to check for readiness.

## Browser access

Set `CORS_ORIGINS` to a comma-separated list of exact browser origins, such as
`http://localhost:5173,https://app.example.com`. Use the origin as shown by
`window.location.origin`, without a path or trailing slash. An explicit list
applies in every environment.

If `CORS_ORIGINS` is empty or unset, development and test allow all origins
and staging and production allow no cross-origin reads. Set `NODE_ENV`
explicitly when deploying because it defaults to `development`.

Same-origin requests still work.
Non-browser clients can still call the API, so protect private endpoints
with authentication and authorization.

Helmet sets security headers on all responses. Development disables HSTS
and automatic HTTPS upgrades to support local HTTP servers.

## Rate limiting

API routes share a limit of 100 requests per client per minute. Set
`RATE_LIMIT_MAX` and `RATE_LIMIT_WINDOW_MS` to adjust it. GET and HEAD
requests to the health and readiness endpoints are exempt. Clients that
exceed the limit receive HTTP 429 and a `Retry-After` header.

The default store is local to each Node process and resets on restart.
Use a shared store if multiple instances need one quota. Behind a reverse
proxy, configure Express `trust proxy` for your deployment so the limiter
can identify clients correctly.

## JSON bodies and logs

`JSON_BODY_LIMIT_BYTES` defaults to 102400 (100 KiB). Larger JSON bodies
receive HTTP 413. Other content types need their own parsers and limits.

HTTP logs omit query strings, headers and bodies. Pino also redacts the
credential keys listed in `src/utils/logger.js` at the root and up to two
levels below it. Keep secrets out of paths, messages, stack traces and
arbitrary nested objects. Redaction matches structured fields by name.

## Testing

Run `npm test` once or `npm run test:watch` during development. Vitest
discovers `tests/**/*.test.js`. Supertest imports the Express app directly,
so you don't need to start the server. Tests use the root API prefix and
silent logging. Optional test settings can go in `.env.test`.

Run `npm run test:coverage` to measure all JavaScript files under `src/`,
including files the tests never import. Open `coverage/index.html` for
line-by-line results or use `coverage/lcov.info` with CI tools.
The command fails if overall coverage falls below 70% for statements,
branches or lines, or 60% for functions. Regular `npm test` skips coverage.

## API reference

Run `npm run start:dev` and open [Scalar](http://localhost:8080/docs)
or download the [OpenAPI document](http://localhost:8080/openapi.json).
Both paths follow `APP_BASE_PATH`. For example, with `APP_BASE_PATH=/api/v1`,
open `/api/v1/docs`.

Documentation defaults to enabled in development only. Set `DOCS_ENABLED`
to `true` or `false` to override it. Both endpoints are public when enabled.
The interactive page loads Scalar from jsDelivr. The JSON document works
offline. Update `src/config/openapi.js` when changing the API.

## Continuous integration

GitHub Actions runs on pull requests, pushes to `main` or `master`, and
manual dispatch. The workflow uses the Node.js version in `.nvmrc`.
To reproduce its checks locally, run `npm ci`, `npm run lint`, then
`npm run test:coverage`.

## Dependency updates and releases

Dependabot checks npm dependencies and GitHub Actions weekly. Vitest and
its coverage provider are grouped in the same update.

To release, run `npm version patch --no-git-tag-version` (or use `minor`
or `major`) and include both package files in a pull request to `master`.
After a successful CI run, a merged pull request that increases the
`package.json` version creates a matching tag such as `v1.2.3` on the merge
commit and a GitHub release with generated notes. Prerelease versions
such as `1.2.3-rc.1` are marked as prereleases.

Direct pushes, unchanged versions, downgrades and manual runs skip
publication. Existing releases are skipped and conflicting tags fail the
job. The release job uses the built-in GitHub token and needs permission
to write repository contents. The workflow does not publish to npm.
