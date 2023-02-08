import { css } from '@emotion/react';
import { ReactNode } from 'react';
import { cssVar } from '../../primitives';

interface KeyboardKeyProps {
  readonly children: ReactNode;
}

export const KeyboardKey = ({
  children,
}: KeyboardKeyProps): ReturnType<React.FC> => {
  return <div css={keyboardKeyStyles}>{children}</div>;
};

const keyboardKeyStyles = css({
  display: 'inline',
  boxSizing: 'border-box',
  textAlign: 'center',
  backgroundColor: cssVar('backgroundColor'),
  cursor: 'pointer',
  padding: 4,
  border: `1px solid ${cssVar('strongerHighlightColor')}`,
  borderRadius: 10,
});
