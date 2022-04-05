import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';

const unitStyles = css({
  marginLeft: '0.5rem',
});

interface TableCellWithUnitProps {
  children: ReactNode;
  showUnit: boolean;
  unit?: string;
}

export const TableCellWithUnit = ({
  children,
  showUnit,
  unit,
}: TableCellWithUnitProps): ReturnType<FC> => {
  return (
    <span>
      {children}
      <span
        contentEditable={false}
        css={[unitStyles, !showUnit && { display: 'none' }]}
      >
        {unit}
      </span>
    </span>
  );
};
