import { FC } from 'react';
import { organisms } from '@decipad/ui';
import { Result, SerializedType } from '@decipad/computer';
import { ValueCell } from '../../types';
// import { SmartRow } from '../SmartRow';

interface PowerRowProps {
  type: SerializedType;
  value: ValueCell;
}

export const PowerHeader: FC<PowerRowProps> = ({
  type,
  value,
}: PowerRowProps) => {
  return (
    <organisms.CodeResult
      value={value as Result.Result['value']}
      variant="inline"
      type={type}
    />
  );
};
