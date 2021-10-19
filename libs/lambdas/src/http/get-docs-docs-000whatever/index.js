import asap from '@architect/asap';

const params = { cacheControl: 'max-age=0', spa: true };
exports.handler = asap(params);
