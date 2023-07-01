import { join } from 'node:path';
import { Script, createContext } from 'node:vm';
import { readFileSync } from 'node:fs';
import { Handler } from 'aws-lambda';
import * as Prism from 'prismjs';
import 'cross-fetch/polyfill';
import { Boom } from '@hapi/boom';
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
  const myexports = {};
  const vmContext: Record<string, unknown> = {
    ...global,
    ...dom,
    ...dom.window,
    myexports,
    exports,
    require,
    __dirname,
    __filename,
    URL,
    Prism,
    TextEncoder,
    TextDecoder,
    AbortController,
    console,
    fetch,
    setImmediate,
    window: dom.window,
    document: dom.window.document,
    navigator: dom.window.navigator,
    Element: dom.window.Element,
  };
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
  script.runInContext(createContext(vmContext), {
    displayErrors: true,
  });
  return myexports.remoteHandler(request, context, callback);
};
