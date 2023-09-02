const baseConfig = require('../../tailwind.config');

/** @type {import('tailwindcss').Config} */
module.exports = {
  ...baseConfig,
  content: ['../../libs/ui/src/**/*.{ts,tsx}'],
};
