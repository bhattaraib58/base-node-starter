# Developer guide

[Back to README](../README.md)

## Add an endpoint

Follow the [sample route](../src/routes/test.routes.js). Keep related files easy to find by using the same feature name across directories, such as `user.routes.js` and `user.service.js`.

1. Define Joi schemas for `body`, `query` or `params` in `src/validations/`.
2. Put reusable logic in `src/services/`. Read `req.validated` in `src/controllers/` and return `{ data }` with optional `meta`.
3. Register the handler in `src/routes/` and mount its router in [routes/index.js](../src/routes/index.js).

   ```js
   router.post('/', validate(userValidation.create), userController.create);
   ```

4. Update [openapi.js](../src/config/openapi.js) manually. The [docs test](../tests/integration/docs.test.js) checks the exact path list and assumes each path supports GET. Adjust it for new methods or required inputs.
5. Add a Supertest case in [tests/integration](../tests/integration) using [app.js](../src/app.js).

## Errors and logs

Throw `new AppError(404, 'User not found')` for expected failures. Express 5 forwards rejected handler promises to the [error handler](../src/middlewares/errorHandler.js).

Use `req.log` in handlers or the [shared logger](../src/utils/logger.js) in services. Match `X-Request-Id` to `req.id` in HTTP logs and `requestId` in service logs.

## Checks and releases

Run `npm run lint` and `npm run test:coverage` before opening a PR.

To release, run `npm version patch --no-git-tag-version` or substitute `minor` or `major`. Commit both package files. After a version bump merges into `master` and CI passes, [GitHub Actions](../.github/workflows/ci.yml) creates the tag and GitHub release. If your project uses `main`, update the workflow's `master` checks.
