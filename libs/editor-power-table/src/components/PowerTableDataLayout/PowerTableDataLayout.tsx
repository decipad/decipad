import { FC, useMemo } from 'react';
import { Interpreter, Result, SerializedType } from '@decipad/computer';
import { molecules } from '@decipad/ui';
import { DataGroup, ValueCell } from '../../types';
import { PowerHeader } from '..';
import { treeToTable, Element as GroupElement } from '../../utils/treeToTable';
import { usePowerTableLayoutData } from '../../hooks';

export interface HeaderProps {
  type?: SerializedType;
  value?: ValueCell;
  rowSpan?: number;
  colSpan?: number;
}

export interface SmartProps {
  columns: Result.Result[];
}

interface PowerTableDataGroupProps {
  group: GroupElement<DataGroup>[][];
  Header: FC<HeaderProps>;
  Smart: FC<SmartProps>;
}

const FakeSmart = () => <span>hey</span>;

const PowerTableDataGroup: FC<PowerTableDataGroupProps> = ({
  group,
  Header,
}: PowerTableDataGroupProps) => {
  return (
    <>
      {group.map((rowElements) => (
        <molecules.PowerTableRow>
          {rowElements.map((element) => (
            <Header
              type={element.type}
              value={element.value}
              rowSpan={element.rowspan}
              colSpan={element.colspan}
            />
          ))}
        </molecules.PowerTableRow>
      ))}
    </>
  );
};

export interface PowerTableLayoutProps {
  values: Interpreter.ResultTable;
  types: SerializedType[];
}

export const PowerTableDataLayout: FC<PowerTableLayoutProps> = ({
  values,
  types,
}: PowerTableLayoutProps) => {
  const groups = usePowerTableLayoutData(values, types);
  const table = useMemo(() => groups.map(treeToTable), [groups]);
  return (
    <>
      {table.map((row) => (
        <PowerTableDataGroup
          group={row}
          Header={PowerHeader}
          Smart={FakeSmart}
        />
      ))}
    </>
  );
};
