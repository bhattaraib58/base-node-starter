import logger from '../utils/logger.js';

/**
 * Service To Fetch All.
 *
 * @returns {Array}
 */
export function fetchAll() {
  logger.debug('Fetching test data');

  return new Promise((resolve) => {
    resolve({ source: 'Test', data: [] });
  });
}
