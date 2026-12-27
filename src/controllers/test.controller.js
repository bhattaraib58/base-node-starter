import * as testService from '../services/test.service.js';

/**
 * Return the sample collection with its source.
 *
 * @param {Object} _req
 * @param {Object} res
 */
export async function fetchAll(_req, res) {
  const data = await testService.fetchAll();

  res.json({ data, meta: { source: 'Test' } });
}
