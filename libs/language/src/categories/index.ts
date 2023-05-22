import { getDefined } from '@decipad/utils';
import { AST, Context } from '..';
import { inferExpression } from '../infer';
import { evaluate, Realm } from '../interpreter';
import { ColumnLikeValue, getColumnLike } from '../value';
import { buildType as t, InferError, Type } from '../type';
import { getIdentifierString } from '../utils';

export const inferCategories = async (
  ctx: Context,
  category: AST.Categories
): Promise<Type> => {
  const scope = getDefined(category.scope);
  if (!scope.isRoot()) {
    return t.impossible(InferError.forbiddenInsideFunction('category'));
  }

  const [nameExp, contentsExp] = category.args;

  const name = getIdentifierString(nameExp);
  const contents = await inferExpression(ctx, contentsExp);

  return (
    await (await (await contents.isColumn()).reduced()).isPrimitive()
  ).mapType(async (setCell) => {
    if (scope.has(name) && scope.get(name) !== category) {
      return t.impossible(InferError.duplicatedName(name));
    }
    return t.column(await setCell, name);
  });
};

export const evaluateCategories = async (
  realm: Realm,
  category: AST.Categories
): Promise<ColumnLikeValue> => {
  const [, contentsExp] = category.args;
  const contents = await evaluate(realm, contentsExp);
  return getColumnLike(contents);
};
