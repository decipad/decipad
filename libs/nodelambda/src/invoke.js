const { Worker } = require('worker_threads');

const functions = new Map();

module.exports = function invoke(params, callback) {
  const { options, request, timeout, update } = params
  const { env, cwd } = options;
  const functionPath = cwd + '/index.js';

  const runner = runnerFor(functionPath);
}

function runnerFor(functionName) {
  let fn = functions.get(functionName);
  if (!fn) {
    const workerData = {
      arcConfig: JSON.parse(env.__ARC_CONFIG__),
      arcContext: JSON.parse(env.__ARC_CONTEXT__),
      functionPath,
    };

    const workerOptions = {
      env,
      stdin: true,
      stdout: true,
      stderr: true,
      workerData,
    };

    fn = {
      worker: new Worker(functionName, workerOptions),
      ready: false,
    };

    functions.set(functionName, fn);
  }

  return fn;
}

module.exports = function invokeByRunning (params, callback) {
  const { options, request, timeout, update } = params
  const { env, cwd } = options;
  const functionPath = cwd + '/index.js';
  const headers = {
    'content-type': 'text/html; charset=utf8;',
    'cache-control': 'no-cache, no-store, must-revalidate, max-age=0, s-maxage=0'
  }
  const apiType = process.env.ARC_API_TYPE

  const event = JSON.parse(request);


  const workerPath = __dirname + '/run.js';
  const child = new Worker(workerPath, workerOptions)
  const pid = child.threadId
  let sentEventToWorker = false;
  let timedout = false
  let returned = false
  let output
  let error
  let murderInProgress
  let closed

  // Ensure we don't have dangling processes due to open connections, etc.
  function maybeShutdown () {
    update.debug.status(`${functionPath} (pid ${pid}) shutting down`)
    if (!murderInProgress && !closed) {
      update.debug.status(`${functionPath} (pid ${pid}) is still running, terminating now...`)
      murderInProgress = true
      if (error) {
        update.error(`${functionPath} (pid ${pid}) caught hanging execution with an error, attempting to exit 1`)
      }
      child.terminate();
    }
    else {
      update.debug.status(`${functionPath} (pid ${pid}) is not running (termination in progress: ${murderInProgress}; process closed: ${closed}`)
    }
  }

  // Set an execution timeout
  let to = setTimeout(function () {
    timedout = true
    let duration = `${timeout / 1000}s`
    update.warn(`${functionPath} timed out after hitting its ${duration} timeout!`)
    maybeShutdown(`${duration} timeout`)
  }, timeout)

  // End execution
  function done (code) {
    if (closed) return
    closed = true

    clearTimeout(to) // ensure the timeout doesn't block
    if (timedout) {
      callback(null, {
        statusCode: 500,
        headers,
        body: `<h1>Timeout Error</h1>
        <p>Lambda <code>${cwd}</code> timed out after <b>${timeout / 1000} seconds</b></p>`
      })
    }
    else if (error) {
      callback(null, {
        statusCode: 502,
        headers,
        body: `<h1>Requested function is missing or not defined, or unknown error</h1>
        <p>${error}</p>
        `
      })
    }
    else if (code === 0 || returned) {
      if (!returned && apiType === 'http') {
        callback()
      }
      else if (output) {
        // If it's an error pretty print it
        if (output.name && output.message && output.stack) {
          output.body = `
          <h1>${output.name}</h1>
          <p>${output.message}</p>
          <pre>${output.stack}</pre>
          `
          output.code = 500
          output.type = 'text/html'
        }
        // otherwise just return the command line
        callback(null, output)
      }
      else {
        callback(null, {
          statusCode: 500,
          headers,
          body: `<h1>Async error</h1>
<p><strong>Lambda <code>${functionPath}</code> ran without executing the completion callback or returning a value.</strong></p>

<p>Dependency-free functions, or functions that use <code>@architect/functions arc.http.async()</code> must return a correctly formatted response object.</p>

<p>Functions that utilize <code>@architect/functions arc.http()</code> must ensure <code>res</code> gets called</p>

<p>Learn more about <a href="https://arc.codes/primitives/http">dependency-free responses</a>, or about using <code><a href="https://arc.codes/reference/functions/http/node/classic">arc.http()</a></code> and <code><a href="https://arc.codes/reference/functions/http/node/async">arc.http.async()</a></code></p>.
          `
        })
      }
    }
    else {
      callback(null, {
        statusCode: 500,
        headers,
        body: `<h1>Error</h1>
        <p>Process exited with ${code}<p>`
      })
    }
  }

  child.on('message', (message) => {
    if (message === 'ready') {
      sentEventToWorker = true;
      child.postMessage(event);
      return;
    }

    if (!sentEventToWorker) {
      throw new Error('Got message from worker without sending any event');
    }
    output = message;
    returned = true;
    maybeShutdown();
  });


  child.once('error', err => {
    error = err
    maybeShutdown()
  })

  child.once('exit', (code) => {
    update.debug.status(`${functionPath} (pid ${pid}) emitted 'exit' (code '${code}')`)
    done(code)
  })
}
