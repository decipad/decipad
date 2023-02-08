import { Result } from '@decipad/computer';
import { AnyElement } from '@decipad/editor-types';
import { useDelayedValue } from '@decipad/react-utils';
import { css } from '@emotion/react';
import React, { ReactNode } from 'react';
import { code, cssVar, setCssVar } from '../../primitives';
import { codeBlock } from '../../styles';
import { InlineCodeError } from '../../molecules';

const rootStyles = css({
  padding: '0px 12px',
  borderRadius: '10px',
  position: 'relative',
  display: 'flex',
});

const errorResultStyles = css({
  gridArea: 'inline-res',
  maxWidth: '100%',
  display: 'flex',
  justifySelf: 'end',
  alignSelf: 'flex-start',
  padding: '10px 0',

  userSelect: 'all',
});

const codeStyles = css(code, {
  flexGrow: 1,
  ...setCssVar('currentTextColor', cssVar('strongTextColor')),
  lineHeight: codeBlock.lineHeight,
  whiteSpace: 'pre-wrap',
});

interface TableColumnFormulaProps {
  readonly children: ReactNode;
  readonly result?: Result.Result<'type-error'>;
  readonly element?: AnyElement;
}

export const TableColumnFormula = ({
  children,
  result,
}: TableColumnFormulaProps): ReturnType<React.FC> => {
  const freshError = result ? <InlineCodeError {...result} /> : null;
  const errorResult = useDelayedValue(freshError, freshError != null);

  return (
    <div css={rootStyles} spellCheck={false} data-testid="code-line">
      <code css={codeStyles}>{children}</code>
      <output css={errorResultStyles} contentEditable={false}>
        {errorResult}
      </output>
    </div>
  );
};
