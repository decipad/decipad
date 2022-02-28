// eslint-disable-next-line @typescript-eslint/no-var-requires
const withNx = require('@nrwl/next/plugins/with-nx');

const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  async rewrites() {
    return [
      {
        source: '/:any*',
        destination: '/',
      },
    ];
  },
  future: {
    webpack5: true,
  },
  webpack({ module: { rules, ...module }, ...config }) {
    return {
      ...config,
      module: {
        ...module,
        rules: [
          {
            oneOf: [
              {
                resourceQuery: /raw/,
                type: 'asset/source',
              },
              {
                test: /\.(gif|jpg|png)$/,
                type: 'asset/resource',
                generator: {
                  filename: 'static/chunks/[hash]-[name][ext]',
                },
              },
              ...rules,
            ],
          },
        ],
      },
    };
  },
};

// Make sure adding Sentry options is the last code to run before exporting, to
// ensure that your source maps include changes from all other Webpack plugins
module.exports = withNx(nextConfig);
