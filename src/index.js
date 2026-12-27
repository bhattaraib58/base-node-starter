import app from './app.js';
import config from './config/index.js';
import logger from './utils/logger.js';

app.listen(config.app.port, config.app.host, () => {
  logger.info(`Listening on http://${config.app.host}:${config.app.port}`);
});
