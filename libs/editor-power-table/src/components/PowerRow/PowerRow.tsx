import { FC } from 'react';
import { organisms } from '@decipad/ui';
import { Result } from '@decipad/computer';
import { RowLayout } from '../../types';

interface PowerRowProps {
  row: RowLayout;
}

export const PowerRow: FC<PowerRowProps> = ({ row }: PowerRowProps) => (
  <>
    <tr>
      <th rowSpan={row.rowSpan}>
        <organisms.CodeResult
          value={row.value as Result.Result['value']}
          variant="inline"
          type={row.type}
        />
      </th>
    </tr>
    {row.rest.map((r) => (
      <PowerRow row={r}></PowerRow>
    ))}
  </>
);
