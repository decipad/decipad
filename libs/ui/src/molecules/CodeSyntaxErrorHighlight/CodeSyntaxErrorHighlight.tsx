import { FC, ReactNode } from 'react';
import { css } from '@emotion/react';
import { Tooltip } from '../../atoms';
import { codeErrorIconFill } from '../../primitives';

const highlightStyles = css({
  borderBottom: `1px dotted ${codeErrorIconFill.rgb}`,
  color: codeErrorIconFill.rgb,
});

interface CodeSyntaxErrorHighlightProps {
  children: ReactNode;
  kind?: 'mismatched-brackets' | 'never-closed' | 'never-opened';
}

export const CodeSyntaxErrorHighlight = ({
  children,
  kind,
}: CodeSyntaxErrorHighlightProps): ReturnType<FC> => {
  return (
    <Tooltip trigger={<span css={highlightStyles}>{children}</span>}>
      {kind === 'never-closed' &&
        'Did you forget the closing bracket "]" or typed one too many brackets?'}
      {kind === 'never-opened' &&
        'Did you forget the opening bracket "[" or typed one too many brackets?'}
      {kind === 'mismatched-brackets' &&
        'This bracket does not match the other one.'}
      {kind == null && 'This character is invalid here'}
    </Tooltip>
  );
};
