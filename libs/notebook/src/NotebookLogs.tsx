/* eslint-disable no-console */
import stringify from 'json-stringify-safe';
import { debounce } from 'lodash';
import { FC, PropsWithChildren, useEffect } from 'react';

type Fn = (...args: unknown[]) => unknown;

const DEBOUNCE_PUSH_TO_REMOTE_MS = 1_000;

const contents: string[] = [];

const pushToRemote = debounce(() => {}, DEBOUNCE_PUSH_TO_REMOTE_MS);

const pushConsoleCall = (method: string, args: unknown[]) => {
  contents.push(stringify({ method, args }));
  pushToRemote();
};

const override = <F extends Fn>(fn: F, name: string): F => {
  return ((...args) => {
    pushConsoleCall(name, args);
    return fn.apply(console, args);
  }) as F;
};

const overrideConsole = () => {
  const { log, trace, dir, debug, info, warn, error } = console;

  console.log = override(console.log, 'log');
  console.trace = override(console.trace, 'trace');
  console.dir = override(console.dir, 'dir');
  console.debug = override(console.debug, 'debug');
  console.info = override(console.info, 'info');
  console.warn = override(console.warn, 'warn');
  console.error = override(console.warn, 'error');

  return () => {
    console.log = log;
    console.trace = trace;
    console.dir = dir;
    console.debug = debug;
    console.info = info;
    console.warn = warn;
    console.error = error;
  };
};

export const NotebookLogs: FC<PropsWithChildren> = ({ children }) => {
  useEffect(overrideConsole, []);
  return <>{children}</>;
};
