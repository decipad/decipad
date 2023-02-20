import groupBy from 'lodash/groupBy';
import sortBy from 'lodash/sortBy';
import { getDefined } from '@decipad/utils';
import type { Identifier } from './AutoCompleteMenu';

export function groupIdentifiers(
  identifiers: Identifier[],
  isResult: boolean,
  result: string | null,
  isInTable: string
) {
  const {
    variable: variables,
    function: functions,
    column: columns,
  } = groupBy(identifiers, (ident) => ident.kind) as {
    [key: string]: Identifier[] | undefined;
  };

  const tableGroups = groupBy(columns, (col) => col.inTable ?? '');

  // Shouldn't happen, but just in case
  delete tableGroups[''];

  const toGroup = (idents?: Identifier[], title = '') => ({
    title,
    items:
      idents?.map((i) => ({
        identifier: i.identifier,
        kind: i.kind,
        type: i.type,
        focused: isResult && i.kind === 'variable' && i.identifier === result,
        blockId: i.blockId,
      })) ?? [],
    tableName: idents?.[0]?.inTable,
  });

  return sortBy(
    [
      toGroup(variables, 'Variables'),
      ...Object.values(tableGroups).map((idents) =>
        toGroup(idents, getDefined(idents[0].inTable))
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
