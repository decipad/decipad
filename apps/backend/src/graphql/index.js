const merge = require('lodash.merge');
const glbl = require('./global');
const teams = require('./teams');

exports.typedefs = ({ gql }) =>
  [glbl.typedefs, teams.typedefs].map((typedef) => typedef(gql));

exports.resolvers = merge(glbl.resolvers, teams.resolvers);
