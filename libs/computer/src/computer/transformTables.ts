import {
  Table,
  TableColumn,
  TableSpread,
  TableColumnAssign,
} from 'libs/language/src/parser/ast-types';
import { IdentifiedBlock, ProgramBlock } from '../types';
import { groupBy } from 'lodash';

/** Takes a list of programs, finds columns defined inside tables, pulls them out and inlines them. */
export const transformTables = (programs: ProgramBlock[]) => {
  const inlined = [] as ProgramBlock[];

  programs.forEach((program) => {
    const { block } = program;
    if (!block) {
      inlined.push(program);
      return;
    }

    const [statement] = block.args;
    if (statement.type !== 'table') {
      inlined.push(program);
      return;
    }

    const [tableDef, ...columnDefsOrTableSpreads] = statement.args;
    const grouped = groupBy(columnDefsOrTableSpreads, 'type');

    // curse lodash and its poor type safety
    const tableColumns = (grouped['table-column'] || []) as TableColumn[];
    const tableSpreads = (grouped['table-spread'] || []) as TableSpread[];
    console.log('grouped', grouped);

    const newTable: Table = {
      ...statement,
      args: [tableDef, ...tableSpreads],
    };

    block.args[0] = newTable;
    inlined.push(program);

    tableColumns.forEach((column) => {
      // This should never happen
      if (
        !('definesVariable' in program) ||
        program.definesVariable === undefined
      ) {
        return;
      }
      const tableName = program.definesVariable;
      const columnName = column.args[0].args[0];
      const expression = column.args[1];

      const tableColumnAssign: TableColumnAssign = {
        type: 'table-column-assign',
        args: [
          { type: 'tablepartialdef', args: [program.definesVariable] },
          { type: 'coldef', args: [columnName] },
          expression,
        ],
      };

      // create a new block
      const newProgram: IdentifiedBlock = {
        type: 'identified-block',
        id: block.id,
        definesTableColumn: [tableName, columnName],
        block: {
          id: block.id,
          type: 'block',
          args: [tableColumnAssign],
        },
      };

      inlined.push(newProgram);
    });
  });

  return inlined;
};
