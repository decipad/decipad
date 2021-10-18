const {transform, features: bubleFeatures} = require('@philpl/buble');

// This file is designed to mimic what's written in
// https://github.com/kitten/buble/blob/mini/src/index.js, with custom transforms options,
// so that webpack can consume it correctly.
exports.features = bubleFeatures;

exports.transform = function customTransform(source, options) {
  return transform(source, {
    ...options,
    transforms: {
      asyncAwait: false,
      classes: false,
      getterSetter: false,
      ...options.transforms,
    },
  });
};
