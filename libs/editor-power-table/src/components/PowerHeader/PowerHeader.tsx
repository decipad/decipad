import { FC } from 'react';
import { organisms } from '@decipad/ui';
import { Result, SerializedType } from '@decipad/computer';
import { ValueCell } from '../../types';
// import { SmartRow } from '../SmartRow';

interface PowerRowProps {
  type?: SerializedType;
  value?: ValueCell;
  rowSpan?: number;
  colSpan?: number;
}

export const PowerHeader: FC<PowerRowProps> = ({
  type,
  value,
  rowSpan = 1,
  colSpan = 1,
}: PowerRowProps) => {
  if (!type || !value) {
    return null;
  }
  return (
    <th rowSpan={rowSpan} colSpan={colSpan}>
      <organisms.CodeResult
        value={value as Result.Result['value']}
        variant="inline"
        type={type}
      />
    </th>
  );
};
