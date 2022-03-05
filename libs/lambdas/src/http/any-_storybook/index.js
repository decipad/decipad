import asap from '@architect/asap';

const serve = asap({
  cacheControl: 'max-age=0',
  sandboxPath: 'public',
  env: process.env.ARC_ENV || 'testing',
});

export const handler = async (req) => {
  if (req.path === '/.storybook') {
    return {
      statusCode: 301,
      headers: {
        location: '/.storybook/index.html',
      },
    };
  }
  return serve(req);
};
