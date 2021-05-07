'use strict';

const arc = require('@architect/functions');

const observedTables = ['userkeys'];

const observedMethods = ['put', 'delete'];

module.exports = async function tables() {
  const tables = await arc.tables();

  for (const observedTable of observedTables) {
    observe(tables, observedTable);
  }

  return tables;
};

function observe(tables, tableName) {
  const table = tables[tableName];
  for (const methodName of observedMethods) {
    const method = table[methodName];
    table[methodName] = (...args) => {
      return method.apply(table, args);
    };
  }
}
