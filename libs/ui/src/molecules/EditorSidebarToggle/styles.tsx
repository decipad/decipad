import { css } from '@emotion/react';
import { cssVar, shortAnimationDuration } from '../../primitives';

export const sidebarSegmentButtonsStyles = (open: boolean) =>
  css({
    zIndex: 3,
    top: 90,
    right: open ? 312 : 12,
    transition: `right ${shortAnimationDuration} ease-in-out`,
    div: {
      backgroundColor: cssVar('backgroundColor'),
      flexDirection: 'column',
      gap: 4,
      padding: 2,
    },

    svg: {
      width: '20px !important',
      height: '20px !important',
    },
  });

export const sidebarToggleStyles = css({
  width: 34,
  height: 34,
  cursor: 'pointer',
  display: 'grid',
  borderRadius: 4,
  ':hover': {
    backgroundColor: cssVar('strongHighlightColor'),
  },
});
