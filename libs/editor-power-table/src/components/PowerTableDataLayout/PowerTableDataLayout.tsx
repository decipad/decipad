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
  group: GroupElement<DataGroup>[];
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
      {group.map((element) => (
        <Header
          type={element.type}
          value={element.value}
          rowSpan={element.rowspan}
          colSpan={element.colspan}
        />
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
  const table = useMemo(
    () => treeToTable({ children: groups } as DataGroup),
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
            Smart={FakeSmart}
          />
        </molecules.PowerTableRow>
      ))}
    </>
  );
};
