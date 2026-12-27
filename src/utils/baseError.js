import { STATUS_CODES } from 'node:http';

/** Application error whose 4xx message is safe to show to clients. */
export default class AppError extends Error {
  constructor(status, message = STATUS_CODES[status] ?? 'Request failed') {
    super(message);
    this.name = 'AppError';
    this.status = status;
  }
}
