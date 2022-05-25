import { FC } from 'react';
import { Result, SerializedType } from '@decipad/computer';
import {
  PowerTableDataLayout as TPowerTableDataLayout,
  ValueCell,
} from '../../types';

export interface HeaderProps {
  type: SerializedType;
  value: ValueCell;
}

export interface SmartProps {
  columns: Result.Result[];
}

export interface PowerTableLayoutProps {
  layout: TPowerTableDataLayout;
  Header: FC<HeaderProps>;
  Smart: FC<SmartProps>;
}

export const PowerTableDataLayout: FC<PowerTableLayoutProps> = ({
  layout,
  Header,
  Smart,
}: PowerTableLayoutProps) => {
  return (
    <>
      {layout.map((row) => (
        <>
          <tr key="h">
            <th rowSpan={row.headerRowSpan}>
              <Header type={row.type} value={row.value} />
            </th>
          </tr>
          {row.rest.length > 0 && (
            <PowerTableDataLayout
              layout={row.rest}
              Header={Header}
              Smart={Smart}
            ></PowerTableDataLayout>
          )}
          {row.smartRowRowSpan > 0 && (
            <tr key="s">
              <th rowSpan={row.smartRowRowSpan} colSpan={row.rest.length}>
                <Smart columns={row.restColumns}></Smart>
              </th>
            </tr>
          )}
        </>
      ))}
    </>
  );
};
