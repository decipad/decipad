import asap from '@architect/asap';

const params = { cacheControl: 'max-age=0' };
console.log('STORYBOOK');
exports.handler = asap(params);
