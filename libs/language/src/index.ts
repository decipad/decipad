/* istanbul ignore file: just config and re-export */
import 'reflect-metadata';
import 'regenerator-runtime/runtime.js';
export { parse } from './parser';
export { inferTargetStatement } from './infer';
export { run } from './interpreter';
export { Type } from './type';
export * from './computer';
