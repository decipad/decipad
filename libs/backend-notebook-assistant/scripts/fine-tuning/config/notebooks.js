/* eslint-disable no-underscore-dangle */
const { join } = require('node:path');

exports.notebooks = [
  'apple-model.json',
  'chartr1.json',
  'chartr2.json',
  'investor-update-example.json',
  'offer-letter.json',
  'performance-summary-letter.json',
  'sales-pipeline.json',
  'seed-founders.json',
  'shilling.json',
  'sprint-capacity.json',
  'stock-options-startup.json',
].map((path) => join(__dirname, '..', 'notebooks', path));
