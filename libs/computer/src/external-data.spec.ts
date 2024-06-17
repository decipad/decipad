import { ProgramBlock } from '@decipad/computer-interfaces';
import {
  Computer,
  astNode,
  buildType,
  deserializeType,
  serializeType,
} from '.';
import { Result } from '@decipad/language-interfaces';
import { N } from '@decipad/number';

function getProgram(
  tableId: string,
  tableName: string,
  columnId: string,
  columnName: string
): [Map<string, ProgramBlock[]>, Map<string, Result.Result>] {
  const programBlocks: Map<string, ProgramBlock[]> = new Map();

  programBlocks.set(tableId, [
    {
      type: 'identified-block',
      id: tableId,
      block: {
        id: tableId,
        type: 'block',
        args: [astNode('table', astNode('tabledef', tableName))],
      },
      definesVariable: tableName,
    },
  ]);

  programBlocks.set(columnId, [
    {
      type: 'identified-block',
      id: columnId,
      block: {
        id: columnId,
        type: 'block',
        args: [
          astNode(
            'table-column-assign',
            astNode('tablepartialdef', tableName),
            astNode('coldef', columnName),
            astNode('externalref', columnId)
          ),
        ],
      },
      definesTableColumn: [tableName, columnName],
    },
  ]);

  const externalDatas = new Map<string, Result.Result>();
  externalDatas.set(columnId, {
    type: serializeType(buildType.column(deserializeType({ kind: 'number' }))),
    value: [N(5)],
  });

  return [programBlocks, externalDatas];
}

it('pushes two external datas', async () => {
  const computer = new Computer();

  const [programBlocks, externalDatas] = getProgram(
    'table-1-id',
    'table-1-name',
    'column-1-id',
    'column-1-name'
  );

  await computer.pushComputeDelta({
    extra: { upsert: programBlocks },
    external: { upsert: externalDatas },
  });

  expect(computer.getLatestProgram().length).toMatchInlineSnapshot(`2`);

  const [newProgramBlocks, newExternalDatas] = getProgram(
    'table-2-id',
    'table-2-name',
    'column-2-id',
    'column-2-name'
  );

  await computer.pushComputeDelta({
    extra: { upsert: newProgramBlocks },
    external: { upsert: newExternalDatas },
  });

  expect(computer.getLatestProgram().length).toMatchInlineSnapshot(`4`);
});
