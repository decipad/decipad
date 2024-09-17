import { cssVar, p12Medium } from '@decipad/ui';
import { css } from '@emotion/react';
import styled from '@emotion/styled';
import { hideOnPrint } from 'libs/ui/src/styles/editor-layout';
import { deciOverflowStyles } from 'libs/ui/src/styles/scrollbars';

const commonWrapper = css({
  display: 'flex',
  gap: '8px',
  border: `1px solid ${cssVar('backgroundDefault')}`,
  borderRadius: '16px',
  padding: '16px',
});

export const ResultPreviewTableWrapper = styled.div(
  deciOverflowStyles,
  commonWrapper,
  {
    width: '100%',
    flexDirection: 'column',
    height: '100%',

    // Select first row as header part.
    'div:first-child': {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      height: '32px',
    },
  }
);

export const ResultPreviewVariableWrapper = styled.div(
  deciOverflowStyles,
  commonWrapper,
  { flexDirection: 'row' }
);

export const ChangeVariableTypeButton = styled.button(p12Medium, hideOnPrint, {
  display: 'inline-flex',
  gap: 4,
  padding: '2px 4px',
  alignItems: 'center',

  borderRadius: '6px',
  border: `1px solid ${cssVar('borderSubdued')}`,

  backgroundColor: cssVar('backgroundSubdued'),
  cursor: 'pointer',

  ':hover, :focus': {
    backgroundColor: cssVar('backgroundHeavy'),
  },

  'span:first-child': {
    width: '16px',
    display: 'grid',
  },
});

export const PreviewActionsWrapper = styled.div({
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  div: {
    display: 'flex',
    width: '100%',
    justifyContent: 'space-between',
  },
});
