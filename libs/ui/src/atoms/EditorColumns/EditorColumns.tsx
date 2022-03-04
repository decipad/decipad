import { Children, FC } from 'react';
import { css } from '@emotion/react';
import { minWidth } from '../../primitives/breakpoints';

const getStyles = (count: number) =>
  css({
    [minWidth('medium')]: {
      gridTemplateColumns: `repeat(${count}, 1fr)`,
    },
    display: 'grid',
    gap: '40px',
  });

export const EditorColumns: FC = ({ children }) => {
  return <div css={getStyles(Children.count(children))}>{children}</div>;
};
