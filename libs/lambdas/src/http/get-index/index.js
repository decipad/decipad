import asap from '@architect/asap';

console.log('Hey');
const params = { cacheControl: 'max-age=0', spa: true, passthru: true };
export const handler = asap(params);
