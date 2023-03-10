import { FC } from 'react';
import { css } from '@emotion/react';
import { cssVar, smallCode } from '../../primitives';

const explanationTextStyles = css({
  backgroundColor: 'pink',
  lineHeight: '16px',
  padding: '0.5rem 0.25rem 0.25rem',
  code: css(smallCode, {
    marginTop: '0.25rem',
    display: 'block',
    borderRadius: '3px',
    padding: '0.25rem',
    backgroundColor: cssVar('tooltipCodeBackground'),
    color: cssVar('strongTextColor'),
    overflow: 'scroll',
  }),
});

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
          css={[
            explanationTextStyles,
            {
              maxHeight: '200px',
              overflowY: 'auto',
            },
          ]}
        >
          {explanation}
        </span>
      </span>
    </div>
  );
};
