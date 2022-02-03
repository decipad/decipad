import { css } from '@emotion/react';
import { ReactNode } from 'react';
import {
  code,
  codeBubbleBackground,
  codeBubbleText,
  p16Regular,
} from '../../primitives';

const styles = css(code, {
  color: codeBubbleText.rgb,
  backgroundColor: codeBubbleBackground.rgb,
  padding: `calc((${p16Regular.fontSize} - ${code.fontSize}))`,
  borderRadius: '4px',
  margin: '0 6px',
});

interface CodeProps {
  readonly children: ReactNode;
}
export const Code = ({ children }: CodeProps): ReturnType<React.FC> => {
  return <code css={styles}>{children}</code>;
};
