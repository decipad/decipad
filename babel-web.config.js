const config = require('./babel.config');
const babelrc = require('./babel-web.babelrc');
const tsconfig = require('./tsconfig.json');
const path = require('path');

//
// OK, Bear with me!
//
// This takes the paths defined in our tsconfig, and makes sure
// that jest knows what they all are!
//

const reducedTsconfig = {};
for (const [key, value] of Object.entries(tsconfig.compilerOptions.paths)) {
  const correctedPath = value[0].replaceAll(/\/index\.tsx?/g, '');

  reducedTsconfig[key] = path.join(__dirname, correctedPath);
}

console.log(reducedTsconfig);

module.exports = {
  presets: [...config.presets, ...babelrc.presets],
  plugins: [...config.plugins, ...babelrc.plugins],
  moduleNameMapper: reducedTsconfig,
};
