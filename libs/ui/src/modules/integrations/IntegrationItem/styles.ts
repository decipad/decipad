import { css } from '@emotion/react';
import { cssVar, p12Bold, p8Medium } from 'libs/ui/src/primitives';

export const IntegrationItemStyled = css({
  display: 'flex',
  padding: '8px',
  alignItems: 'center',
  gap: '12px',

  borderRadius: '8px',
  border: `1px solid ${cssVar('borderSubdued')}`,
});

export const IntegrationItemIconWrapper = css({
  display: 'grid',
  placeItems: 'center',
  flexShrink: 0,
  width: '40px',
  height: '40px',
  backgroundColor: cssVar('iconBackground'),
  borderRadius: '8px',

  '& > svg': {
    width: '100%',
    height: '100%',
  },
});

export const IntegrationItemTextAndActions = css({
  display: 'flex',
  width: '100%',
  alignItems: 'center',

  p: {
    display: 'flex',
    gap: '4px',
  },

  'div:first-of-type': {
    width: '100%',
    flexDirection: 'column',
    gap: '4px',

    'p:first-of-type': {
      color: cssVar('textTitle'),
    },

    'p:last-of-type': {
      color: cssVar('textSubdued'),
    },
  },

  'div:last-of-type': {
    display: 'flex',
    gap: '4px',
    marginLeft: 'auto',

    div: {
      padding: '6px',
      borderRadius: '4px',
    },

    svg: {
      width: '16px',
      height: '16px',
    },
  },
});

export const IntegrationItemIconDisabledWrapper = css(
  IntegrationItemIconWrapper,
  {
    backgroundColor: cssVar('iconColorSubdued'),
    svg: {
      filter: 'grayscale(1)',
    },
  }
);

export const IntegrationItemDisabledTextAndActions = css(
  IntegrationItemTextAndActions,
  {
    p: { color: `${cssVar('textDisabled')} !important` },
  }
);

export const IntegrationDeleteText = css(p12Bold, {
  width: '160px',
  textAlign: 'center',
});

export const IntegrationSoonTag = css(p8Medium, {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: '4px',
  borderRadius: '4px',
  backgroundColor: cssVar('backgroundHeavier'),
});

export const IntegrationActionItemStyled = css(IntegrationItemStyled);

export const IntegrationConnectButton = css({
  justifySelf: 'flex-end',
  flexShrink: 0,
});
