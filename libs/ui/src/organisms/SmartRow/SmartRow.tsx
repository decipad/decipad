import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';

interface SmartRowProps {
  readonly smartCells: ReactNode[];
}

export const SmartRow: FC<SmartRowProps> = ({ smartCells }) => {
  return (
    <>
      {smartCells
        .filter((_, i) => i !== 0)
        .map((smartCell, index) => (
          <th key={index}>{smartCell}</th>
        ))}
      <th css={css({ display: 'none' })}></th>
    </>
  );
};
