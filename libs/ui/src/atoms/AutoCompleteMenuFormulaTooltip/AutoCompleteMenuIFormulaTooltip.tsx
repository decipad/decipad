import { FC } from 'react';
import { css } from '@emotion/react';
import { cssVar, smallCode, p12Medium } from '../../primitives';

const explanationTextStyles = css({
  // backgroundColor: 'lightblue',
  lineHeight: '16px',
  padding: '4px',
  fontSize: '8pt',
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

const maxSpace = css({
  maxHeight: '200px',
  overflowY: 'auto',
});

const FormulaTooltipBoxStyles = css(p12Medium, {
  width: '220px',
  backgroundColor: cssVar('notebookStateDisabledLight'),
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
  minHeight: '163px',
});

interface AutoCompleteMenuFormulaTooltipProps {
  readonly explanation?: string;
  readonly syntax?: string;
  readonly example?: string;
  readonly formulaGroup?: string;
}

export const AutoCompleteMenuFormulaTooltip = ({
  explanation,
  syntax,
  example,
  formulaGroup,
}: AutoCompleteMenuFormulaTooltipProps): ReturnType<FC> => {
  return (
    <div css={FormulaTooltipBoxStyles}>
      <span css={FormulaTooltipContentStyles}>
        explanation
        <span css={[explanationTextStyles, maxSpace]}>{explanation}</span>
        <span>
          syntax: <span css={[explanationTextStyles, maxSpace]}>{syntax}</span>
        </span>
        <span>
          example: <span css={[explanationTextStyles, maxSpace]}>{example}</span>
        </span>
        <span>
          formulaGroup: <span css={[explanationTextStyles, maxSpace]}>{formulaGroup}</span>
        </span>
      </span>
    </div>
  );
};
