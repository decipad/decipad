import { FC } from 'react';
import { atoms, molecules, organisms } from '@decipad/ui';
import { Result } from '@decipad/computer';
import { RowLayout } from '../../types';
import { SmartRow } from '../SmartRow';

interface PowerRowProps {
  row: RowLayout;
  isLastRow?: boolean;
}

const layoutToColumns = (layout: RowLayout): Result.Result[] => {
  const restColumns: Result.Result[] = layout.rest.map((l) =>
    layoutToColumns(l)
  );
  return [layout as Result.Result, ...restColumns];
};

export const PowerRow: FC<PowerRowProps> = ({
  row,
  isLastRow = false,
}: PowerRowProps) => (
  <>
    <molecules.PowerTableRow>
      <atoms.PowerTableHeader
        rowSpan={row.rowSpan}
        isBottomLeftHeader={isLastRow}
        isLastHeader={row.rest.length === 0}
      >
        <organisms.CodeResult
          value={row.value as Result.Result['value']}
          variant="inline"
          type={row.type}
        />
      </atoms.PowerTableHeader>
    </molecules.PowerTableRow>
    {row.rest.map((r, index) => (
      <PowerRow key={index} row={r}></PowerRow>
    ))}
    <SmartRow columns={layoutToColumns(row)}></SmartRow>
  </>
);
