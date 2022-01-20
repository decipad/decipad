import React, { ComponentProps, ReactNode } from 'react';
import { Result } from '@decipad/language';
import { css } from '@emotion/react';
import { noop } from '@decipad/utils';
import { CodeError } from '../../atoms';
import { CodeResult } from '..';
import { code, cssVar, p14Regular, setCssVar } from '../../primitives';
import { codeBlock } from '../../styles';
import { Caret } from '../../icons';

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

const codeWrapperStyles = css({
  display: 'grid',
  gridGap: '5%',
  gridTemplateColumns: '70% 25%',
});

const codeStyles = css(code, {
  ...setCssVar('currentTextColor', cssVar('strongTextColor')),
  lineHeight,
  whiteSpace: 'pre-wrap',
});

const caretButtonStyles = css({
  justifySelf: 'baseline',
  '> svg': {
    width: '16px',
    height: '16px',
  },
});

const inlineResultStyles = css(p14Regular, {
  ...setCssVar('currentTextColor', cssVar('weakTextColor')),

  display: 'flex',
  gap: '8px',
  justifySelf: 'end',
  maxWidth: '100%',

  lineHeight,

  // Truncates text
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});

const expandedResultStyles = css({
  display: 'grid',
  padding: '8px',
});

interface CodeLineProps {
  readonly children: ReactNode;
  readonly displayInline?: boolean;
  readonly displayExpanded?: boolean;
  readonly expand?: boolean;
  readonly highlight?: boolean;
  readonly onChangeExpand?: (isExpanded: boolean) => void;
  readonly result?: Result;
  readonly syntaxError?: ComponentProps<typeof CodeError>;
}

export const CodeLine = ({
  children,
  displayInline = false,
  displayExpanded = false,
  expand = false,
  highlight = false,
  onChangeExpand = noop,
  result,
  syntaxError,
}: CodeLineProps): ReturnType<React.FC> => {
  const renderInlineResult =
    !syntaxError &&
    result &&
    (displayInline || result.type.kind === 'type-error');
  const renderExpandedResult = expand && displayExpanded;

  return (
    <div
      css={[
        codeLineStyles,
        (renderExpandedResult || highlight) && highlightedLineStyles,
      ]}
    >
      <div css={codeWrapperStyles}>
        <code css={codeStyles}>{children}</code>
        <output css={inlineResultStyles} contentEditable={false}>
          {renderInlineResult && result && (
            <CodeResult {...result} variant="inline" />
          )}
          {syntaxError && <CodeError {...syntaxError} />}

          {displayExpanded && (
            <button
              css={caretButtonStyles}
              onClick={() => {
                onChangeExpand(!expand);
              }}
            >
              <Caret variant={expand ? 'up' : 'down'} />
            </button>
          )}
        </output>
      </div>
      {renderExpandedResult && result && (
        <div css={expandedResultStyles} contentEditable={false}>
          <CodeResult {...result} variant="block" />
        </div>
      )}
    </div>
  );
};
