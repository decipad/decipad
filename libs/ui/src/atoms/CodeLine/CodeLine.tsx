import { css } from '@emotion/react';
import { ReactNode } from 'react';
import { code, cssVar, setCssVar } from '../../primitives';
import { SlateElementProps } from '../../utils';

const styles = css(code, {
  ...setCssVar('normalTextColor', cssVar('strongTextColor')),
  // overflowWrap: 'break-word',
  padding: '8.5px 0',

  wordWrap: 'break-all',
  maxWidth: '100%', // guarantees cell contents don't bleed.
});

interface CodeLineProps extends SlateElementProps {
  readonly children: ReactNode;
}

export const CodeLine = ({
  children,
  slateAttrs,
}: CodeLineProps): ReturnType<React.FC> => {
  return (
    <div css={styles} {...slateAttrs}>
      {children}
    </div>
  );
};
