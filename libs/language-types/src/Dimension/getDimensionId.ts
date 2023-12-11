import { Type } from '../Type';

export const resolveIndexDelegation = (
  ctx: Context,
  _indexName: string
): string => {
  let indexName = _indexName;
  const sourceType = ctx.stack.get(indexName, 'function');
  if (
    sourceType &&
    sourceType.delegatesIndexTo &&
    sourceType.delegatesIndexTo !== indexName
  ) {
    indexName = resolveIndexDelegation(ctx, sourceType.delegatesIndexTo);
  }
  return indexName;
};

export const getDimensionId = (ctx: Context, type: Type, index: number) => {
  let source = type.indexedBy;
  if (source) {
    source = resolveIndexDelegation(ctx, source);
  }
  return source ?? index;
};
