'use strict';

const modules = require('./modules');

module.exports = ({ gql }) => modules.map(({ typedefs }) => typedefs(gql));
