import { FC, useMemo } from 'react';
import { Interpreter, Result, SerializedType } from '@decipad/computer';
import { molecules } from '@decipad/ui';
import { ValueCell } from '../../types';
import { PowerHeader } from '..';
import { treeToTable } from '../../utils/treeToTable';
import { usePowerTableLayoutData } from '../../hooks';
import { SmartCell } from '../SmartCell';
import { PowerTableDataGroup } from '../PowerTableDataGroup';

export interface HeaderProps {
  type?: SerializedType;
  value?: ValueCell;
  rowSpan?: number;
  colSpan?: number;
}

export interface SmartProps {
  column: {
    type: SerializedType;
    value: Result.ColumnLike<Result.Comparable>;
  };
  rowSpan?: number;
  colSpan?: number;
}

export interface PowerTableLayoutProps {
  values: Interpreter.ResultTable;
  types: SerializedType[];
}

export const PowerTableDataLayout: FC<PowerTableLayoutProps> = ({
  values,
  types,
}: PowerTableLayoutProps) => {
  const groups = usePowerTableLayoutData(values, types);
  const table = useMemo(
    () =>
      treeToTable({
        elementType: 'group',
        children: groups,
      }),
    [groups]
  );
  return (
    <>
      {table.map((row, index) => (
        <molecules.PowerTableRow key={index}>
          <PowerTableDataGroup
            key={index}
            group={row}
            Header={PowerHeader}
            SmartCell={SmartCell}
          />
        </molecules.PowerTableRow>
      ))}
    </>
  );
};
