import { Result } from '@decipad/language';
import { css } from '@emotion/react';
import { ReactNode } from 'react';
import { CodeError, CodeErrorProps } from '../../atoms';
import { CodeResult } from '..';
import { code, cssVar, p14Regular, setCssVar } from '../../primitives';
import { SlateElementProps } from '../../utils';

const lineHeight = '240%'; // Equivalent to 34px line height

const styles = css(code, {
  ...setCssVar('currentTextColor', cssVar('strongTextColor')),

  display: 'grid',
  gridGap: '5%',
  gridTemplateColumns: '70% 25%',

  lineHeight,
  whiteSpace: 'pre-wrap',

  ':hover': {
    background: cssVar('highlightColor'),
    borderRadius: '10px',
    boxShadow: `4px 0px 0px 0px ${cssVar(
      'highlightColor'
    )}, -4px 0px 0px 0px ${cssVar('highlightColor')}`,
  },
});

const inlineStyles = css(p14Regular, {
  ...setCssVar('currentTextColor', cssVar('weakTextColor')),

  justifySelf: 'end',
  maxWidth: '100%',

  lineHeight,

  // Truncates text
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});

interface CodeLineProps extends SlateElementProps {
  readonly children: ReactNode;
  readonly displayInline?: boolean;
  readonly result?: Result;
  readonly syntaxError?: CodeErrorProps;
}

export const CodeLine = ({
  children,
  displayInline = false,
  result,
  slateAttrs,
  syntaxError,
}: CodeLineProps): ReturnType<React.FC> => {
  return (
    <div css={styles} {...slateAttrs}>
      <div>{children}</div>
      <div css={inlineStyles} contentEditable={false}>
        {!syntaxError && displayInline && result && (
          <CodeResult {...result} variant="inline" />
        )}
        {syntaxError && <CodeError {...syntaxError} />}
      </div>
    </div>
  );
};
