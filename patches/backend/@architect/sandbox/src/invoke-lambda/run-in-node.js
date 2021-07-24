let load = require('./runtimes/_loader');
let spawn = require('./spawn');
let runNodeInLambda = require('./nodelambda/invoke');

const runInNodeLambda = true;

module.exports = function runInNode(params, callback) {
  if (runInNodeLambda) {
    runNodeInLambda(params, callback);
    return;
  }
  const { lambda } = params;
  let { node } = load();
  let minify = (script) => '"' + script.replace(/\n/g, '').trim() + '"';
  let script = minify(node);
  spawn(
    {
      command: 'node',
      args: ['-e', script],
      ...params,
    },
    callback
  );
};
