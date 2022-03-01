import { HttpHandler } from '@architect/functions';

export const handler: HttpHandler = async () => {
  console.log('HEY');
  return {
    statusCode: 301,
    headers: {
      location: '/.storybook/index.html',
    },
  };
};
