import { FC } from 'react';
import { css } from '@emotion/react';
import { cssVar, smallCode } from '../../primitives';

const explanationTextStyles = css({
  //backgroundColor: 'lightblue',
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
  margin: '3px 3px 3px 0px',
  borderRadius: '8px',
  padding: '0px 0px 0px 2px',
});

const FormulaTooltipContentStyles = css({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  minHeight: '183px',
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
