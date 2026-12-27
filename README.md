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
