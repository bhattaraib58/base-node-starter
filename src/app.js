import cors from 'cors';
import express from 'express';
import bodyParser from 'body-parser';
import responseTime from 'response-time';

import config from './config/index.js';
import routes from './routes/index.js';

import requestLogger from './middlewares/requestLogger.js';
import { errorHandler, notFound } from './middlewares/errorHandler.js';

const app = express();
app.locals.shuttingDown = false;

app.use(requestLogger);
app.use(cors());
app.use(responseTime());
app.use(bodyParser.json());

// API Routes
app.use(config.baseAPI, routes);

app.use(notFound);
app.use(errorHandler);

export default app;
