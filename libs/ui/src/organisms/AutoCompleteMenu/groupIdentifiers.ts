import groupBy from 'lodash/groupBy';
import sortBy from 'lodash/sortBy';
import type { Identifier } from './AutoCompleteMenu';

export function groupIdentifiers(
  identifiers: Identifier[],
  isResult: boolean,
  result: string | null,
  isInTable: string
) {
  const {
    variable: variables = [],
    function: functions = [],
    column: columns = [],
  } = groupBy(identifiers, (ident) =>
    ident.kind === 'variable' && ident.type === 'table' ? 'column' : ident.kind
  ) as {
    [key: string]: Identifier[] | undefined;
  };

  const tableGroups = groupBy(columns, (col) =>
    col.type === 'table' ? col.identifier : col.inTable ?? ''
  );

  // Shouldn't happen, but just in case
  delete tableGroups[''];

  const toGroup = (
    idents: Identifier[],
    title: string,
    tableName?: string
  ) => ({
    title,
    items: idents.map((i) => ({
      identifier: i.identifier,
      explanation: i.explanation,
      syntax: i.syntax,
      example: i.example,
      formulaGroup: i.formulaGroup,
      kind: i.kind,
      type: i.type,
      focused: isResult && i.kind === 'variable' && i.identifier === result,
      blockId: i.blockId,
    })),
    tableName,
  });

  return sortBy(
    [
      toGroup(variables, 'Variables'),
      ...Object.entries(tableGroups).map(([tbl, idents]) =>
        toGroup(idents, tbl, tbl)
      ),
      toGroup(functions, 'Functions'),
    ],
    (g) => {
      if (isInTable === g.tableName) {
        return 0;
      }
      return 1;
    }
  ).filter((g) => g.items.length > 0);
}
