import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';

interface SmartRowProps {
  readonly smartCells: ReactNode[];
}

export const SmartRow: FC<SmartRowProps> = ({ smartCells }) => {
  return (
    <tr css={[css({ position: 'relative' })]} contentEditable={false}>
      <th key="firstcol"></th>
      {smartCells.map((smartCell, index) => (
        <th key={index}>{index > 0 && smartCell}</th>
      ))}
      <th css={css({ display: 'none' })}></th>
    </tr>
  );
};
