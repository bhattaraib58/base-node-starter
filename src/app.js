import cors from 'cors';
import express from 'express';
import bodyParser from 'body-parser';
import responseTime from 'response-time';

import config from './config.js';
import routes from './routes/routes.js';

import * as errorHandler from './middlewares/errorHandler.js';

const app = express();

app.use(cors());
app.use(responseTime());
app.use(bodyParser.json());
app.use(errorHandler.bodyParser);

// API Routes
app.use(config.baseAPI, routes);

app.use(errorHandler.genericErrorHandler);
app.use(errorHandler.methodNotAllowed);

export default app;
