import * as testService from '../services/test.service.js';

/**
 * Controller to Fetch All.
 *
 * @param {*} req
 * @param {*} res
 */
export async function fetchAll(req, res) {
  const data = await testService.fetchAll();

  res.json({ data });
}
