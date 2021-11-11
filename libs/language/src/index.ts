/* istanbul ignore file: just config and re-export */
import type { Interpreter } from './interpreter';
import type { Value } from './interpreter/Value';
import type { Type, SerializedType } from './type';

export { tokenize } from './grammar';
export { parse, AST, Parser } from './parser';
export { inferBlock, makeContext } from './infer';
export type { Context } from './infer';
export type { Interpreter } from './interpreter';
export * from './run';
export { Scalar, Date, Range, TimeQuantity, Column } from './interpreter/Value';

export { prettyPrintAST } from './parser/utils';
export type { SerializedType } from './type';
export {
  Type,
  build as buildType,
  deserializeType,
  serializeType,
} from './type';
export type { Time } from './date';
export type { ExternalData } from './data';
export * from './computer';
export * from './editorSupport';

export interface Result {
  type: Type;
  value: Interpreter.Result;
}

export interface InjectableExternalData {
  type: Type;
  value: Value;
}
export type ExternalDataMap = Map<string, InjectableExternalData>;

export interface AutocompleteName {
  kind: 'function' | 'variable';
  type: SerializedType;
  name: string;
}
