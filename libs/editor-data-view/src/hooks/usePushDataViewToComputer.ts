import { useEffect, useMemo, useRef } from 'react';
import { DataViewElement } from '@decipad/editor-types';
import {
  type ProgramBlock,
  type Result,
  astNode,
  serializeType,
  deserializeType,
  buildType,
} from '@decipad/computer';
import { AggregationKind, DataGroup } from '../types';
import { useComputer } from '@decipad/react-contexts';
import { dequal } from '@decipad/utils';
import { useGroupsToColumns } from './useGroupsToColumns';

export interface UsePushDataViewToComputerOptions {
  element: DataViewElement;
  groups: DataGroup[] | undefined;
  dataViewName: string;
  tableName?: string;
  aggregationTypes: (AggregationKind | undefined)[];
  roundings: Array<string | undefined>;
}

export const usePushDataViewToComputer = ({
  element,
  groups = [],
  dataViewName,
  tableName,
  aggregationTypes,
  roundings,
}: UsePushDataViewToComputerOptions): void => {
  const computer = useComputer();
  const columns = useGroupsToColumns({
    computer,
    tableName,
    groups,
    aggregationTypes,
    roundings,
  });
  const computeDeps = useMemo(
    () => [columns, groups, tableName, aggregationTypes, roundings],
    [aggregationTypes, columns, groups, roundings, tableName]
  );
  const lastPushed = useRef(computeDeps);
  const lastPushedName = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (tableName) {
      if (
        dequal(computeDeps, lastPushed.current) &&
        dataViewName === lastPushedName.current
      ) {
        // IMPORTANT: keeps the computer from triggering a data view change and cycle
        return;
      }

      lastPushed.current = computeDeps;
      lastPushedName.current = dataViewName;
      (async () => {
        const blockId = element.id;
        // send the result to the computer

        const externalDatas = [] as [string, Result.Result][];
        const programBlocks: ProgramBlock[] = [
          // Table = {}
          {
            type: 'identified-block',
            id: blockId,
            block: {
              id: blockId,
              type: 'block',
              args: [astNode('table', astNode('tabledef', dataViewName))],
            },
            definesVariable: dataViewName,
            isArtificial: true,
          },
        ];
        let index = -1;
        for (const { type: colType, name: colName, value } of columns) {
          index += 1;
          const dataRef = `${blockId}--${index}`;

          // Table.Column = {Data}
          programBlocks.push({
            type: 'identified-block',
            id: dataRef,
            block: {
              id: dataRef,
              type: 'block',
              args: [
                astNode(
                  'table-column-assign',
                  astNode('tablepartialdef', dataViewName),
                  astNode('coldef', colName),
                  astNode('externalref', dataRef)
                ),
              ],
            },
            definesTableColumn: [dataViewName, colName],
            isArtificial: true,
          });

          externalDatas.push([
            dataRef,
            {
              type: serializeType(
                buildType.column(deserializeType(colType), dataViewName, index)
              ),
              value,
            },
          ]);
        }

        computer.pushExternalDataUpdate(blockId, externalDatas);
        computer.pushExtraProgramBlocks(blockId, programBlocks);
      })();
    }
  }, [
    columns,
    computeDeps,
    computer,
    dataViewName,
    element.children,
    element.id,
    tableName,
  ]);
};
