import {
  TableColumn,
  TableSpread,
  TableColumnAssign,
} from 'libs/language/src/parser/ast-types';
import { ProgramBlock } from '../types';
import { groupBy } from 'lodash';
import { decilang } from '..';
import { statementToIdentifiedBlock } from 'libs/editor-language-elements/src/utils/statementToIdentifiedBlock';

/** Takes a list of programs, finds columns defined inside tables, pulls them out and inlines them. */
export const transformTables = (programs: ProgramBlock[]) => {
  return programs.flatMap((program) => {
    const { block } = program;
    if (!block) return program;

    const [statement] = block.args;
    if (statement.type !== 'table') return program;

    const [tableDef, ...columnDefsOrTableSpreads] = statement.args;
    const grouped = groupBy(columnDefsOrTableSpreads, 'type');

    // curse lodash and its poor type safety
    const tableColumns = (grouped['table-column'] || []) as TableColumn[];
    const _tableSpreads = (grouped['table-spread'] || []) as TableSpread[];

    const [tableName] = tableDef.args;

    const tableItself = statementToIdentifiedBlock(
      block.id,
      decilang`${{ name: tableName }} = {}`
    );

    const assigns = [tableItself];

    tableColumns.forEach((column) => {
      const [colDef, expression] = column.args;
      const columnAssign = decilang<TableColumnAssign>`${{
        name: tableName,
      }}.${{ name: colDef.args[0] }} = ${expression}`;

      assigns.push(statementToIdentifiedBlock(block.id, columnAssign));
    });
    return assigns;
  });
};
