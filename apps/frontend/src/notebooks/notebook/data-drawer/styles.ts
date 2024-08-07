import { cssVar, p13Medium } from '@decipad/ui';
import styled from '@emotion/styled';

export const DataDrawerEditor = styled.div({
  display: 'flex',
  justifyContent: 'center',
  gap: '8px',
  width: '100%',
  height: '32px',

  color: cssVar('textTitle'),
});

export const DataDrawerNameWrapper = styled.div({
  borderRadius: '8px',
  border: `1px solid ${cssVar('borderDefault')}`,

  display: 'flex',

  '> div:first-of-type': {
    border: `1px solid ${cssVar('borderDefault')}`,
    borderRadius: '8px',

    padding: '0px 8px',

    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },

  '> div:last-of-type': {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',

    padding: '0px 8px',

    whiteSpace: 'pre',
  },
});

export const DataDrawerCodeWrapper = styled.div({
  borderRadius: '8px',
  border: `1px solid ${cssVar('borderDefault')}`,
  padding: '8px 12px',
  display: 'flex',

  height: '100%',
  width: '100%',

  '::before': {
    content: '"="',
    marginRight: '8px',
  },

  '> aside': {
    marginLeft: 'auto',
    display: 'flex',
    alignItems: 'center',

    svg: {
      width: '32px',
      height: '32px',
    },
  },
});

export const FormulaUnitDrawer = styled.span(p13Medium, {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '2px',
  color: cssVar('themeTextSubdued'),
  svg: { width: '16px', height: '16px' },
  span: { display: 'inline-flex', alignItems: 'center' },
});

export const DataDrawerWrapper = styled.div({
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',
  height: '200px',

  '> div:first-of-type': {
    width: '100%',

    display: 'flex',
    alignItems: 'center',
  },

  '> footer:last-of-type': {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    marginTop: 'auto',
  },
});

export const DataDrawerCloseButton = styled.div({
  width: '24px',
  height: '24px',
  borderRadius: '8px',
  padding: '4px',
  marginLeft: 'auto',

  border: `1px solid ${cssVar('borderDefault')}`,
  backgroundColor: cssVar('backgroundAccent'),

  svg: {
    cursor: 'pointer',
    width: '100%',
    height: '100%',
  },
});
