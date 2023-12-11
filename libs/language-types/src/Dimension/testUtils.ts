import { FromJSArg, fromJS, getColumnLike } from '../Value';
import { HypercubeArg } from './LazyOperation';
import { ContextUtils, DimensionId } from './types';

export const jsCol = (items: FromJSArg) => getColumnLike(fromJS(items));

export const hcArg = (
  col: FromJSArg,
  dimensionId: DimensionId
): HypercubeArg => [fromJS(col), [dimensionId]];

export const makeContext = (): ContextUtils => ({
  retrieveIndexByName: () => null,
});
