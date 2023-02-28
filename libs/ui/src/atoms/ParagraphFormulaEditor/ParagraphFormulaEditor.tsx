import { css } from '@emotion/react';
import { ReactNode } from 'react';
import { cssVar } from '../../primitives';
import { KeyboardKey } from '../KeyboardKey/KeyboardKey';

type ParagraphFormulaEditorProps = {
  readonly formula: ReactNode;
  readonly units?: ReactNode;
  readonly type?: 'formula' | 'input';
  readonly varName?: ReactNode;
  readonly disabled?: boolean;
};

export const ParagraphFormulaEditor = ({
  formula,
  varName,
  units,
  disabled = false,
}: ParagraphFormulaEditorProps) => {
  return (
    <>
      <div css={pParaEditStyles} data-testid={'inline-formula-editor'}>
        <span
          css={[
            pFormulaEditStyles,
            disabled && {
              backgroundColor: cssVar('strongerHighlightColor'),
              cursor: 'not-allowed',
            },
          ]}
        >
          {formula || 'tbd'}
        </span>
        {units && <span css={pUnitsStyle}>{units}</span>}
      </div>
      <div css={instructionsStyle}>
        <div
          css={{ width: '150px', cursor: 'default' }}
          contentEditable={false}
        >
          {varName}
        </div>
        <div>
          <KeyboardKey>ESC</KeyboardKey> or <KeyboardKey>ENTER</KeyboardKey> to
          dismiss
        </div>
      </div>
    </>
  );
};

const pUnitsStyle = css({
  boxSizing: 'border-box',
  maxHeight: '40px',
  height: '40px',
  color: cssVar('currentTextColor'),
  background: cssVar('formulaUnitBackground'),
  paddingRight: 4,
  border: `1px solid ${cssVar('strongerHighlightColor')}`,
  borderRadius: '6px',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  verticalAlign: 'middle',
  whiteSpace: 'nowrap',
  '>span': {
    height: '100%',
    padding: '4px 0 4px 6px',
  },
});

const pParaEditStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: 4,
  minWidth: 350,
});
const pFormulaEditStyles = css({
  boxSizing: 'border-box',
  flexDirection: 'row',
  alignItems: 'center',
  padding: '8px 12px',
  height: '40px',
  maxHeight: '40px',
  background: cssVar('backgroundColor'),
  border: `1px solid ${cssVar('strongerHighlightColor')}`,
  borderRadius: '6px',
  flex: 'none',
  order: 0,
  flexGrow: 1,
});
const instructionsStyle = css({
  height: '36px',
  fontSize: '12px',
  fontWeight: 500,

  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',

  padding: 0,
});
