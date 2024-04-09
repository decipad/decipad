/* eslint-disable @typescript-eslint/promise-function-async */
import { all, map } from '@decipad/generator-utils';
import type { PromiseOrType } from '@decipad/utils';
import type { OneResult, ResultGenerator } from '../Result';
import pSeries from 'p-series';

// const getType = (value: any): string => {
//   return Array.isArray(value) ? 'array' : typeof value;
// };

export const internalMaterializeOneResult = async (
  _immatResult: PromiseOrType<OneResult>
): Promise<OneResult> => {
  const immatResult = await _immatResult;
  // console.log(`materializeOneResult (${getType(immatResult)})`, immatResult);
  if (typeof immatResult === 'function') {
    console.log('immmaterialized function', immatResult);
    const gen = immatResult as ResultGenerator;
    const result = await all(map(gen(), internalMaterializeOneResult));
    // console.warn('FUNCTION RESULT', result);
    return result;
  }
  if (Array.isArray(immatResult)) {
    // TODO: we need to make materialization serial because the language does not yet support concurrency
    const arrayResult = await pSeries(
      immatResult.map((r) => () => internalMaterializeOneResult(r))
    );
    // console.warn('ARRAY RESULT', arrayResult);
    return arrayResult;
  }

  // console.warn('ALREADY MATERIALIZED RESULT', immatResult);
  return immatResult;
};

export const materializeOneResult = async (
  immatResult: PromiseOrType<OneResult>
): Promise<OneResult> => {
  const result = await internalMaterializeOneResult(immatResult);
  console.warn('-> materialized result', result);
  return result;
};
