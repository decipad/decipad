import { Result } from '@decipad/language';
import { css } from '@emotion/react';
import React, { ComponentProps, ReactNode } from 'react';
import { CodeResult } from '..';
import { CodeError } from '../../atoms';
import {
  code,
  cssVar,
  brand50,
  brand200,
  brand500,
  white,
  p14Medium,
  p14Regular,
  setCssVar,
} from '../../primitives';
import { codeBlock } from '../../styles';
import { isTabularType } from '../../utils/results';

const { lineHeight } = codeBlock;

const spacingStyles = css({
  paddingTop: '16px',
});

const highlightedLineStyles = {
  borderColor: brand500.rgb,
};

const codeLineStyles = css({
  backgroundColor: `${brand50.rgb}`,
  ':hover': highlightedLineStyles,

  border: `1px solid ${brand200.rgb}`,
  borderRadius: '10px',

  display: 'grid',
  gridGap: '0 5%',
  // `minmax(0, 70%)` prevents a grid blowout when code line is made out of huge consecutive text.
  gridTemplate: `
    "code            inline-res  " 1fr
    "expanded-res    expanded-res" auto
    /minmax(0, 70%)  25%
  `,

  padding: '11px',
});

const inlineStyles = css({
  gridArea: 'inline-res',
  display: 'flex',
  gap: '8px',
  justifySelf: 'end',
  height: 'fit-content',
  maxWidth: '100%',
  minHeight: lineHeight,
  userSelect: 'none',
});

const codeStyles = css(code, {
  gridArea: 'code',
  padding: '3px 0',
  ...setCssVar('currentTextColor', cssVar('strongTextColor')),
  lineHeight,
  whiteSpace: 'pre-wrap',
  letterSpacing: '0.01em',
});

const inlineResultStyles = css(p14Regular, {
  ...setCssVar('currentTextColor', cssVar('weakTextColor')),
  lineHeight,
  // Truncates text
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  backgroundColor: white.rgb,
  padding: '2px 8px',
  borderRadius: '8px',
  border: `1px solid ${brand200.rgb}`,
});

const expandedResultStyles = css(p14Medium, {
  gridArea: 'expanded-res',
  display: 'grid',
  marginTop: '4px',
});

interface CodeLineProps {
  readonly children: ReactNode;
  readonly displayInline?: boolean;
  readonly highlight?: boolean;
  readonly result?: Result;
  readonly syntaxError?: ComponentProps<typeof CodeError>;
}

export const CodeLine = ({
  children,
  displayInline = false,
  highlight = false,
  result,
  syntaxError,
}: CodeLineProps): ReturnType<React.FC> => {
  const hasResult = result != null;
  const hasTypeError = result != null && result.type.kind === 'type-error';
  const hasSyntaxError = syntaxError != null;
  const hasError = hasSyntaxError || hasTypeError;

  const isTableOrColumn = isTabularType(result?.type);

  const renderExpandedResult = !hasError && hasResult && isTableOrColumn;

  const renderInlineResult =
    hasTypeError || (hasResult && displayInline && !renderExpandedResult);

  return (
    <div css={spacingStyles}>
      <div css={[codeLineStyles, highlight && highlightedLineStyles]}>
        <code css={codeStyles}>{children}</code>
        <div css={inlineStyles} contentEditable={false}>
          {renderInlineResult &&
            !hasSyntaxError &&
            result && ( // The typescript gods demand me to this
              <output css={inlineResultStyles}>
                <CodeResult {...result} variant="inline" />
              </output>
            )}
          {syntaxError && ( // The typescript gods punish me for using hasSyntaxError here
            <div css={inlineResultStyles}>
              <CodeError {...syntaxError} />
            </div>
          )}
        </div>
        {renderExpandedResult && result && (
          <output css={expandedResultStyles} contentEditable={false}>
            <CodeResult {...result} variant="block" />
          </output>
        )}
      </div>
    </div>
  );
};
