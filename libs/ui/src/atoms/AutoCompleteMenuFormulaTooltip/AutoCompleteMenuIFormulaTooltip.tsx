import { FC } from 'react';
import { css } from '@emotion/react';

const FormulaTooltipBoxStyles = css({
  width: '245px',
  backgroundColor: '#F5F7FA',
  height: 'auto',
  display: 'flex',
  flexDirection: 'column',
  margin: '5px 5px 5px 0px',
  borderRadius: '8px',
  padding: '3px 10px',
});

const FormulaTooltipContentStyles = css({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
});

interface AutoCompleteMenuFormulaTooltipProps {
  readonly explanation?: string;
}

export const AutoCompleteMenuFormulaTooltip = ({
  explanation,
}: AutoCompleteMenuFormulaTooltipProps): ReturnType<FC> => {
  return (
    <div css={FormulaTooltipBoxStyles}>
      <span css={FormulaTooltipContentStyles}>
        <span
          style={{
            maxHeight: '200px',
            overflowY: 'auto',
          }}
        >
          {explanation}
        </span>
      </span>
    </div>
  );
};
