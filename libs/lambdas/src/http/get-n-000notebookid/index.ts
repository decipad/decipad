import { join } from 'node:path';
import { createContext, Script } from 'node:vm';
import { readFileSync } from 'node:fs';
import { Handler } from 'aws-lambda';
import * as Prism from 'prismjs';
import 'cross-fetch/polyfill';

const code = readFileSync(join(__dirname, 'mynotebookhandler.js'), 'utf-8');
const script = new Script(code, { filename: 'mynotebookhandler.js' });

export const handler: Handler = async (request, context, callback) => {
  const myexports = {};
  const contextGlobal = {
    ...global,
    __handleParams: {
      request,
      context,
      callback,
    },
    require,
    __filename,
    URL,
    Prism,
    TextEncoder,
    TextDecoder,
    exports: {},
    myexports,
    AbortController,
    console,
    fetch,
  };
  contextGlobal.global = contextGlobal;
  const contextObj = createContext(contextGlobal);
  console.log('prepared context', Object.keys(contextObj));
  script.runInContext(contextObj, {
    timeout: 50000,
    displayErrors: true,
  });
  return myexports.remoteHandler(request, context, callback);
};
