import { css } from '@emotion/react';
import { Children, FC } from 'react';
import { minWidth } from '../../primitives/breakpoints';

const getStyles = (count: number) =>
  css({
    [minWidth('medium')]: {
      gridTemplateColumns: `repeat(${count}, 1fr)`,
    },
    display: 'grid',
    gap: '52px',
  });

export const EditorColumns: FC = ({ children }) => {
  return <div css={getStyles(Children.count(children))}>{children}</div>;
};
