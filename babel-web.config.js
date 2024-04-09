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
// `index.ts.length + 1` is to remove the index.ts and the slash.
//

const reducedTsconfig = {};
for (const [key, value] of Object.entries(tsconfig.compilerOptions.paths)) {
  reducedTsconfig[key] = path.join(
    __dirname,
    value[0].slice(0, value[0].length - ('index.ts'.length + 1))
  );
}

module.exports = {
  presets: [...config.presets, ...babelrc.presets],
  plugins: [...config.plugins, ...babelrc.plugins],
  moduleNameMapper: reducedTsconfig,
};
