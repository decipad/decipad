import { Result } from '@decipad/language';
import { css } from '@emotion/react';
import React, { ComponentProps, ReactNode, useState } from 'react';
import { CodeResult } from '..';
import { CodeError } from '../../atoms';
import { Caret } from '../../icons';
import {
  code,
  cssVar,
  grey300,
  p14Medium,
  p14Regular,
  setCssVar,
} from '../../primitives';
import { codeBlock } from '../../styles';
import { isTabularType } from '../../utils/results';

const { lineHeight } = codeBlock;

const highlightedLineStyles = {
  background: cssVar('highlightColor'),
  borderRadius: '10px',
  boxShadow: `4px 0px 0px 0px ${cssVar(
    'highlightColor'
  )}, -4px 0px 0px 0px ${cssVar('highlightColor')}`,
};

const codeLineStyles = css({
  ':hover': highlightedLineStyles,
});

const gridStyles = css({
  display: 'grid',
  gridGap: '5%',
  gridTemplateColumns: '70% 25%',
});

const codeColumnStyles = css(code, {
  ...setCssVar('currentTextColor', cssVar('strongTextColor')),
  lineHeight,
  whiteSpace: 'pre-wrap',
});

const inlineColumnStyles = css(p14Regular, {
  display: 'flex',
  gap: '8px',
  justifySelf: 'end',
  height: 'fit-content',
  maxWidth: '100%',
});

const codeStyles = css({
  // Hackish way to make slate leafs behave and wrap long pieces of code (e.g. fetch urls).
  // Can't simply use `overflowWrap: 'anywhere'` because Safari does not have support.
  '& span': {
    overflowWrap: 'break-word',
    wordBreak: 'break-word',
  },
});

const inlineResultStyles = css(p14Regular, {
  ...setCssVar('currentTextColor', cssVar('weakTextColor')),

  lineHeight,

  // Truncates text
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});

const caretButtonStyles = css({
  padding: '7px 0',
  '> svg': {
    width: '16px',
    height: '16px',
  },
});

const syntaxErrorStyles = css({
  padding: '7px 0',
});

const expandedResultStyles = css(p14Medium, {
  display: 'grid',
  padding: '8px',
});

const nonTabularResultStyles = css({
  display: 'flex',
  gap: '8px',

  ':before': {
    color: grey300.rgb,
    content: '"="',
  },
});

interface CodeLineProps {
  readonly children: ReactNode;
  readonly displayInline?: boolean;
  readonly highlight?: boolean;
  readonly isLastLine?: boolean;
  readonly result?: Result;
  readonly syntaxError?: ComponentProps<typeof CodeError>;
}

export const CodeLine = ({
  children,
  displayInline = false,
  highlight = false,
  isLastLine = false,
  result,
  syntaxError,
}: CodeLineProps): ReturnType<React.FC> => {
  const [isExpanded, setExpanded] = useState<boolean | null>(null);

  const hasResult = result != null;
  const hasTypeError = result != null && result.type.kind === 'type-error';
  const hasSyntaxError = syntaxError != null;
  const hasError = hasSyntaxError || hasTypeError;

  const isTableOrColumn = isTabularType(result?.type);

  const canExpand = !hasError && hasResult && (isTableOrColumn || isLastLine);

  const renderExpandedResult = canExpand && (isExpanded ?? isLastLine);
  const renderInlineResult =
    hasResult && (hasTypeError || (!renderExpandedResult && displayInline));

  return (
    <div
      css={[
        codeLineStyles,
        (renderExpandedResult || highlight) && highlightedLineStyles,
      ]}
    >
      <div css={gridStyles}>
        <code css={[codeColumnStyles, codeStyles]}>{children}</code>
        <output css={inlineColumnStyles} contentEditable={false}>
          {renderInlineResult &&
            !hasSyntaxError &&
            result && ( // The typescript gods demand me to this
              <output css={inlineResultStyles}>
                <CodeResult {...result} variant="inline" />
              </output>
            )}
          {syntaxError && ( // The typescript gods punish me for using hasSyntaxError here
            <div css={syntaxErrorStyles}>
              <CodeError {...syntaxError} />
            </div>
          )}

          {canExpand && (
            <button
              css={caretButtonStyles}
              onClick={() => {
                setExpanded(!renderExpandedResult);
              }}
            >
              <Caret variant={renderExpandedResult ? 'up' : 'down'} />
            </button>
          )}
        </output>
      </div>
      {renderExpandedResult && result && (
        <output
          css={[
            expandedResultStyles,
            !isTableOrColumn && nonTabularResultStyles,
          ]}
          contentEditable={false}
        >
          <CodeResult {...result} variant="block" />
        </output>
      )}
    </div>
  );
};
