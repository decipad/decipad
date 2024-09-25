import styled from '@emotion/styled';
import {
  cssVar,
  mobileQuery,
  p14Regular,
  smallestMobile,
} from '../../primitives';

export const S = {
  IntegrationWrapper: styled.div({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    width: '500px',
    height: '662px',
    maxHeight: 'calc(100vh - 40px)',
    padding: '32px',
    gap: '20px',

    border: `1px solid ${cssVar('backgroundDefault')}`,
    borderRadius: '24px',

    backgroundColor: cssVar('backgroundMain'),
    [mobileQuery]: { width: smallestMobile.landscape.width },

    section: {
      width: '100%',
    },
  }),
  CloseIconWrapper: styled.div({
    display: 'flex',
    alignItems: 'center',
    width: '100%',

    h2: { ...p14Regular, color: cssVar('textTitle') },

    // back button + close button
    svg: {
      stroke: cssVar('textTitle'),
      width: '16px',
      height: '16px',
      cursor: 'pointer',
    },

    'div:last-child': {
      marginLeft: 'auto',
    },
  }),
} as const;
