import { join } from 'node:path';
import { Script } from 'node:vm';
import { readFileSync } from 'node:fs';
import { Handler } from 'aws-lambda';
import * as Prism from 'prismjs';
import 'cross-fetch/polyfill';
import { createDOM } from './createDOM';
import { baseUrlFromReq } from './baseUrlFromReq';
import documentTemplate from './index.html';

const documentTemplate = readFileSync(join(__dirname, 'index.html'), 'utf-8');
const code = readFileSync(join(__dirname, 'mynotebookhandler.js'), 'utf-8');
const script = new Script(code, { filename: 'mynotebookhandler.js' });

export const handler: Handler = async (request, context, callback) => {
  const notebookId = (request.pathParameters ?? {}).notebookid;
  if (!notebookId) {
    throw Boom.badRequest('no notebook id');
  }
  const baseUrl = baseUrlFromReq(request);
  const path = `/n/${notebookId}`;
  const location = `${baseUrl}${path}`;
  const dom = createDOM(location, documentTemplate);
  const vmContext = dom.getInternalVMContext();
  const myexports = {};
  Object.assign(vmContext, {
    // ...global,
    __handleParams: {
      context,
      callback,
    },
    exports: {},
    require,
    __filename,
    URL,
    Prism,
    TextEncoder,
    TextDecoder,
    myexports,
    AbortController,
    console,
    fetch,
    setImmediate,
  });
  vmContext.global = vmContext;
  // const contextGlobal = {
  //   ...global,
  //   __handleParams: {
  //     request,
  //     context,
  //     callback,
  //   },
  //   require,
  //   __filename,
  //   URL,
  //   Prism,
  //   TextEncoder,
  //   TextDecoder,
  //   exports: {},
  //   myexports,
  //   AbortController,
  //   console,
  //   fetch,
  // };
  script.runInContext(vmContext, {
    displayErrors: true,
  });
  return myexports.remoteHandler(request, context, callback);
};
