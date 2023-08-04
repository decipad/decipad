module.exports = {
  extends: 'lighthouse:default',
  settings: {
    emulatedFormFactor: 'desktop',
    // audits: [
    //   {
    //     path: 'metrics/first-contentful-paint',
    //     options: { scorePODR: 800, scoreMedian: 1600 },
    //   },
    // ],
    // skipAudits: ['valid-source-maps', 'unsized-images'],
    // budgets: [
    //   {
    //     path: '/*',
    //     resourceSizes: [
    //       {
    //         resourceType: 'document',
    //         budget: 18,
    //       },
    //       {
    //         resourceType: 'total',
    //         budget: 200,
    //       },
    //     ],
    //   },
    // ],
  },
};
