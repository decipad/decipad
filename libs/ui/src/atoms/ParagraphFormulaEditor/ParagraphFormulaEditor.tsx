import { css } from '@emotion/react';
import { ReactNode } from 'react';
import { cssVar } from '../../primitives';

type ParagraphFormulaEditorProps = {
  formula: ReactNode;
};

export const ParagraphFormulaEditor = ({
  formula,
}: ParagraphFormulaEditorProps) => {
  return <span css={pFormulaEditStyles}>{formula || 'tbd'}</span>;
};

const pFormulaEditStyles = css({
  boxSizing: 'border-box',
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  padding: '8px 12px',
  background: cssVar('backgroundColor'),
  border: `1px solid ${cssVar('strongerHighlightColor')}`,
  borderRadius: '6px',
  flex: 'none',
  order: 0,
  flexGrow: 1,
});
