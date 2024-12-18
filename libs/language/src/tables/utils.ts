import { getDefined, produce } from '@decipad/utils';
import { AST, Type } from '@decipad/language-interfaces';
// eslint-disable-next-line no-restricted-imports
import {
  getIdentifierString,
  mutateAst,
  walkAst,
} from '@decipad/language-utils';
// eslint-disable-next-line no-restricted-imports
import { type FullBuiltinSpec, operators } from '@decipad/language-builtins';
import { fakeFunctionCall, requiresWholeColumn } from './requiresWholeColumn';

function* nodeNames(node: AST.Ref) {
  yield getIdentifierString(node);
  if (node.previousVarName) {
    yield node.previousVarName;
  }
}

export function refersToOtherColumnsByName(
  expr: AST.Expression,
  columns: Map<string, unknown>
) {
  let isReferringToOtherColumnByName = false;

  walkAst(expr, (node) => {
    if (node.type === 'ref') {
      for (const name of nodeNames(node)) {
        if (columns.has(name)) {
          isReferringToOtherColumnByName = true;
        }
      }
    }
  });

  return isReferringToOtherColumnByName;
}

export const massageColumnType = (
  _type: Type,
  tableName: string,
  columnAst: AST.TableColumnAssign | AST.TableColumn
): Type => {
  let type = _type;
  if (columnAst.type === 'table-column-assign') {
    type = produce(type, (t: Type) => {
      const sortOrder = columnAst.args[3];
      const cellCount = columnAst.args[4];
      if (sortOrder != null) {
        t.atParentIndex = sortOrder;
      }

      if (cellCount != null) {
        t.cellCount = cellCount;
      }
    });
  }

  if (!type.indexedBy) {
    type = produce(type, (t: Type) => {
      t.indexedBy = tableName;
    });
  }

  if (type.cellType) {
    type = produce(type, (t: Type) => {
      t.cellType = massageColumnType(
        getDefined(t.cellType),
        getDefined(type.indexedBy),
        columnAst
      );
    });
  }

  return type;
};

export const fixColumnExp = (
  exp: AST.Expression,
  tableName: string,
  otherColumns: Map<string, Type>
): AST.Expression => {
  const insideColumnCoercionPaths: Array<number[]> = [];

  const insideColumnCoercion = (path: number[]): boolean => {
    return insideColumnCoercionPaths.some(
      (eligiblePath) =>
        eligiblePath.length === 0 || path.every((n, i) => eligiblePath[i] === n)
    );
  };

  if (requiresWholeColumn(exp)) {
    const visitFunctionCall = (
      fnCall: AST.FunctionCall,
      path: number[]
    ): AST.FunctionCall => {
      const functionName = getIdentifierString(fnCall.args[0]);
      const builtIn = operators[functionName];
      if (builtIn) {
        if (builtIn.aliasFor) {
          return visitFunctionCall(
            fakeFunctionCall(fnCall, builtIn.aliasFor),
            path
          );
        }
        if ((builtIn as FullBuiltinSpec).coerceToColumn) {
          insideColumnCoercionPaths.push(path);
        }
      }
      return fnCall;
    };

    const visitAndMutateRef = (ref: AST.Ref): AST.Ref | AST.PropertyAccess => {
      const refName = getIdentifierString(ref);
      if (otherColumns.has(refName)) {
        return {
          type: 'property-access',
          args: [
            {
              type: 'ref',
              args: [tableName],
            },
            { type: 'colref', args: [refName] },
          ],
        };
      }
      return ref;
    };

    const visitNode = (node: AST.Node, path: number[]): AST.Node => {
      if (node.type === 'function-call') {
        return visitFunctionCall(node, path);
      }
      if (node.type === 'ref' && insideColumnCoercion(path)) {
        return visitAndMutateRef(node);
      }
      return node;
    };
    return mutateAst(exp, visitNode) as AST.Expression;
  }

  return exp;
};
