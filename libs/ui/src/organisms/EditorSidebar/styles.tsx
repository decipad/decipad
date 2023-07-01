import { css } from '@emotion/react';
import { cssVar, p12Medium, p14Medium } from '../../primitives';
import { regularBorder } from '../Table/Table';

export const sidebarWrapperStyles = css({
  width: 300,
  borderLeft: regularBorder,
  position: 'fixed',
  height: '100vh',
  top: 66,
  right: 0,
  alignItems: 'center',
  zIndex: 2,
  padding: 14,
  backgroundColor: cssVar('backgroundColor'),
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

export const sidebarToggleStyles = css({
  position: 'fixed',
  zIndex: 3,
  width: 20,
  height: 20,
  top: 90,
  right: 12,
  paddingTop: 2,
  cursor: 'pointer',
  display: 'grid',
  borderRadius: 4,
  ':hover': {
    backgroundColor: cssVar('strongHighlightColor'),
  },
});

export const sidebarColumnStyles = css`
  display: flex;
  padding: 14px 14px 0px 14px;
  flex-direction: column;
  align-items: center;
  gap: 20px;
`;

export const sidebarSearchBoxStyles = css({
  display: 'flex',
  width: 264,
  height: 32,
  padding: '6px 12px 6px 6px',
  alignItems: 'center',
  gap: 10,
  borderRadius: 6,
  border: regularBorder,
  backgroundColor: cssVar('backgroundColor'),
  input: {
    borderRadius: 0,
    border: 0,
    padding: 0,
    borderTop: regularBorder,
    borderBottom: regularBorder,
  },
  '.input-field-container': {
    width: '100%',
  },
});

export const sidebarSearchIconStyles = css`
  display: grid;
  width: 20px;
  height: 20px;
`;
