import React, { ComponentProps, ReactNode } from 'react';
import { Result } from '@decipad/language';
import { css } from '@emotion/react';
import { noop } from '@decipad/utils';
import { CodeError } from '../../atoms';
import { CodeResult } from '..';
import {
  code,
  cssVar,
  grey270,
  p14Medium,
  p14Regular,
  setCssVar,
} from '../../primitives';
import { codeBlock } from '../../styles';
import { Caret } from '../../icons';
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
});

const equalStyles = css({
  color: grey270.rgb,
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
      <div css={gridStyles}>
        <code css={codeColumnStyles}>{children}</code>
        <output css={inlineColumnStyles} contentEditable={false}>
          {renderInlineResult && result && (
            <div css={inlineResultStyles}>
              <CodeResult {...result} variant="inline" />
            </div>
          )}
          {syntaxError && (
            <div css={syntaxErrorStyles}>
              <CodeError {...syntaxError} />
            </div>
          )}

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
        <div
          css={[
            expandedResultStyles,
            !isTabularType(result?.type) && nonTabularResultStyles,
          ]}
          contentEditable={false}
        >
          {!isTabularType(result?.type) && <span css={equalStyles}>=</span>}
          <CodeResult {...result} variant="block" />
        </div>
      )}
    </div>
  );
};
