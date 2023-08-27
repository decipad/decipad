import { nanoid } from 'nanoid';
import { configureScope } from '@sentry/browser';

const TRANSACTION_ID_HEADER_NAME = 'x-transaction-id';

const urlFronString = (href: string) => {
  const base =
    'window' in global && 'location' in window
      ? window.location.origin
      : process.env.DECI_APP_URL_BASE || 'http://localhost:3000';
  return new URL(href, base);
};

export const fetch: typeof global.fetch = (
  _urlOrReq: string | URL | Request,
  init: RequestInit = {}
) => {
  const urlOrReq: URL | Request =
    typeof _urlOrReq === 'string' ? urlFronString(_urlOrReq) : _urlOrReq;

  const { headers = [] } = init;
  const hHeaders = new Headers(headers);
  if (!hHeaders.get(TRANSACTION_ID_HEADER_NAME)) {
    const transactionId = nanoid();
    hHeaders.set(TRANSACTION_ID_HEADER_NAME, transactionId);
    configureScope((scope) => {
      scope.setTag('transaction_id', transactionId);
    });
  }

  return global.fetch(urlOrReq, init);
};
