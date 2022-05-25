import { FC } from 'react';
import { Result, SerializedType } from '@decipad/computer';
import {
  PowerTableDataLayout as TPowerTableDataLayout,
  RowLayout,
  ValueCell,
} from '../../types';

export interface HeaderProps {
  type: SerializedType;
  value: ValueCell;
}

export interface SmartProps {
  columns: Result.Result[];
}

interface PowerTableDataGroupProps {
  group: RowLayout;
  Header: FC<HeaderProps>;
  Smart: FC<SmartProps>;
}

const PowerTableDataGroup: FC<PowerTableDataGroupProps> = ({
  group,
  Header,
  Smart,
}: PowerTableDataGroupProps) => {
  return (
    <>
      <tr key="h" data-type="header">
        <th rowSpan={group.headerRowSpan}>
          <Header type={group.type} value={group.value} />
        </th>
      </tr>
      {group.rest.map((child) => (
        <PowerTableDataGroup group={child} Header={Header} Smart={Smart} />
      ))}
      {group.smartRowRowSpan > 0 && (
        <tr key="s" data-type="smartrow">
          <th rowSpan={group.smartRowRowSpan} colSpan={group.rest.length}>
            <Smart columns={group.restColumns}></Smart>
          </th>
        </tr>
      )}
    </>
  );
};

export interface PowerTableLayoutProps {
  layout: TPowerTableDataLayout;
  Header: FC<HeaderProps>;
  Smart: FC<SmartProps>;
}

const FakeSmart = () => <span>hey</span>;

export const PowerTableDataLayout: FC<PowerTableLayoutProps> = ({
  layout,
  Header,
  Smart,
}: PowerTableLayoutProps) => {
  console.log({ layout });
  return (
    <>
      {layout.map((row) => (
        <PowerTableDataGroup group={row} Header={Header} Smart={FakeSmart} />
      ))}
    </>
  );
};
