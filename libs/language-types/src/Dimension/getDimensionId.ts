import { Type } from '../Type';
import { ContextUtils } from '../ContextUtils';

export const resolveIndexDelegation = (
  utils: ContextUtils,
  _indexName: string
): string => {
  let indexName = _indexName;
  const sourceType = utils.retrieveIndexByName(indexName);
  if (
    sourceType &&
    sourceType.delegatesIndexTo &&
    sourceType.delegatesIndexTo !== indexName
  ) {
    indexName = resolveIndexDelegation(utils, sourceType.delegatesIndexTo);
  }
  return indexName;
};

export const getDimensionId = (
  utils: ContextUtils,
  type: Type,
  index: number
) => {
  let source = type.indexedBy;
  if (source) {
    source = resolveIndexDelegation(utils, source);
  }
  return source ?? index;
};
