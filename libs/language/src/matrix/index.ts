import pSeries from 'p-series';
import produce from 'immer';

import { getOnly } from '@decipad/utils';

import { evaluate, Realm } from '../interpreter';
import { AST, Column, Context, Type } from '..';
import { getIdentifierString } from '../utils';
import { build as t } from '../type';
import { inferExpression } from '../infer';
import { inferMatchers, matchTargets, readSimpleMatchers } from './matcher';
import { evaluateVariable, inferVariable } from './getVariable';

export async function inferMatrixRef(
  context: Context,
  ref: AST.MatrixRef
): Promise<Type> {
  const {
    args: [varExp, matchersExp],
  } = ref;

  const variable = inferVariable(context, getIdentifierString(varExp));
  const matchers = await inferMatchers(context, matchersExp);

  return Type.combine(variable, matchers).mapType(() =>
    produce(variable, (returned) => {
      returned.columnSize = 'unknown';
    })
  );
}

export async function evaluateMatrixRef(
  realm: Realm,
  ref: AST.MatrixRef
): Promise<Column> {
  const {
    args: [varName, matchers],
  } = ref;

  // variable[dimname == needle]
  const variable = evaluateVariable(realm, getIdentifierString(varName));
  const matches = await matchTargets(realm, matchers);

  // Let's run the matcher against every item in Column
  return variable.applyFilterMap(matches);
}

export async function inferMatrixAssign(
  context: Context,
  assign: AST.MatrixAssign
): Promise<Type> {
  const {
    args: [varExp, matchersExp, assigneeExp],
  } = assign;

  const varName = getIdentifierString(varExp);
  const matchers = await inferMatchers(context, matchersExp);
  const assignee = await inferExpression(context, assigneeExp);

  const matcher = getOnly(matchersExp.args);
  const [dimName, needle] = readSimpleMatchers(matcher);

  let newMatrix: Type;
  if (needle == null) {
    // variable[DimName]
    newMatrix = inferVariable(context, dimName).mapType((dim) =>
      t.column(assignee, dim.columnSize as number, dimName)
    );
  } else {
    const variable = inferVariable(context, varName, dimName);

    newMatrix = Type.combine(variable, matchers, assignee)
      .mapType(() => t.column(assignee, 'unknown', dimName))
      .mapType((newMatrix) => variable.sameAs(newMatrix));
  }

  context.stack.set(varName, newMatrix);
  return newMatrix;
}

export async function evaluateMatrixAssign(
  realm: Realm,
  assign: AST.MatrixAssign
): Promise<Column> {
  const {
    args: [varRef, matchers, assignee],
  } = assign;

  const varName = getIdentifierString(varRef);
  const matcher = getOnly(matchers.args);
  const [dimName, needle] = readSimpleMatchers(matcher);

  let newColumn: Column;
  if (needle == null) {
    // Variable[DimName] = ...
    const dimension = evaluateVariable(realm, dimName);

    newColumn = Column.fromValues(
      await pSeries(dimension.values.map(() => () => evaluate(realm, assignee)))
    );
  } else {
    // variable[dimname == needle]
    const variable = evaluateVariable(realm, varName);
    const matches = await matchTargets(realm, matchers);

    newColumn = Column.fromValues(
      await pSeries(
        variable.values.map(
          (currentValue, index) => () =>
            matches[index] ? evaluate(realm, assignee) : currentValue
        )
      )
    );
  }

  realm.stack.set(varName, newColumn);
  return newColumn;
}
