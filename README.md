# Node.js API Starter

A JavaScript API starter for Node.js 24 and Express 5. Uses native ESM, Joi validation, Pino logging and OpenAPI 3.1. No build step required.

## Quick start

Use the Node version in [`.nvmrc`](.nvmrc), then run the following from the project root.

```sh
npm ci
cp -n .env.example .env
npm run start:dev
```

Open [Scalar](http://localhost:8080/docs) to try the API or check [server health](http://localhost:8080/health).

## Commands

| Command                 | Purpose                                    |
| ----------------------- | ------------------------------------------ |
| `npm run start:dev`     | Restart on changes with Nodemon            |
| `npm start`             | Run the server directly                    |
| `npm run lint`          | Check ESLint and Prettier                  |
| `npm run lint:fix`      | Apply automatic fixes                      |
| `npm test`              | Run Vitest and Supertest                   |
| `npm run test:watch`    | Rerun tests on changes                     |
| `npm run test:coverage` | Check coverage and generate an HTML report |

## Configuration

See [`.env.example`](.env.example) for available settings. The server listens on port `8080` by default. Set `APP_BASE_PATH` to prefix all routes, including `/docs` and `/openapi.json`.

**Set `NODE_ENV=production` when deploying.** This disables docs by default and limits cross-origin browser access to the origins listed in `CORS_ORIGINS`.

[Developer guide](docs/development.md) · [MIT license](LICENSE)
