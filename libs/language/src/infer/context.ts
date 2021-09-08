import { AST, ExternalData, ExternalDataRecord } from '..';
import { Type } from '../type';
import { Stack } from '../stack';
import defaultFetch from '../data/default-fetch';

export interface Context {
  stack: Stack<Type>;
  functionDefinitions: Map<string, AST.FunctionDefinition>;
  hasPrevious: boolean;
  fetch: ExternalData.FetchFunction;
  externalData: ExternalDataRecord;
}

export const makeContext = (
  mapInit?: Array<[string, Type]>,
  fetch = defaultFetch,
  externalData = {}
): Context => {
  return {
    stack: new Stack(mapInit),
    functionDefinitions: new Map(),
    hasPrevious: false,
    fetch,
    externalData,
  };
};
