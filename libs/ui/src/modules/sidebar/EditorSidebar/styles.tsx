import { css } from '@emotion/react';
import {
  cssVar,
  p12Medium,
  p14Medium,
  tabletScreenQuery,
} from '../../../primitives';
import { deciOverflowYStyles } from '../../../styles/scrollbars';

export const sidebarColumnStyles = css`
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 16px;
  overflow: hidden;
`;

export const sidebarWrapperStyles = css(
  {
    position: 'relative',
    overflowX: 'hidden',
    width: '420px',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    padding: '16px',
    backgroundColor: cssVar('backgroundMain'),
    borderRadius: 16,
    border: `1px solid ${cssVar('borderDefault')}`,

    [tabletScreenQuery]: {
      border: 'none',
    },
  },
  deciOverflowYStyles
);

export const sidebarContentStyles = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 16,
  width: 288,
  height: '100%',
});

export const sidebarPaddingStyles = css`
  display: flex;
  width: 284px;
  padding: 8px 12px;
  justify-content: space-between;
  align-items: center;
`;

export const sidebarTitleFontStyles = css(p14Medium, { userSelect: 'none' });

export const sidebarTitleContainerStyles = css`
  text-transform: capitalize;
  display: flex;
  align-items: center;
  gap: 6px;
`;

export const sidebarTitleCountStyles = css(
  p12Medium,
  css`
    display: flex;
    padding: 2px 6px;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    border-radius: 4px;
    background: #ecf0f6;
  `
);

export const sidebarEllipsisStyles = css`
  display: flex;
  width: 20px;
  height: 20px;
  padding: 3px 1.5px;
  justify-content: center;
  align-items: center;
`;

export const sidebarSearchBoxStyles = css({
  display: 'flex',
  height: 32,
  padding: '6px 12px 6px 6px',
  alignItems: 'center',
  width: '100%',
  gap: 6,
  borderRadius: 6,
  border: `1px solid ${cssVar('borderSubdued')}`,
  backgroundColor: cssVar('backgroundMain'),
  color: cssVar('textSubdued'),
  input: {
    borderRadius: 0,
    border: 0,
    padding: 0,
    borderTop: `1px solid ${cssVar('borderSubdued')}`,
    borderBottom: `1px solid ${cssVar('borderSubdued')}`,
  },
  '.input-field-container': {
    width: '100%',
  },
});

export const sidebarSearchIconStyles = css({
  width: '20px',
  height: '20px',
  flexShrink: 0,
});
