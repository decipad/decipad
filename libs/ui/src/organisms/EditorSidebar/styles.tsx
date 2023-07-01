import { css } from '@emotion/react';
import { p12Medium, p14Medium } from '../../primitives';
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
});

export const sidebarTitleStyles = css`
  display: flex;
  width: 284px;
  padding: 8px 12px;
  justify-content: space-between;
  align-items: center;
`;

export const sidebarTitleFontStyles = css(p14Medium);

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
  position: 'absolute',
  zIndex: 3,
  width: 20,
  height: 20,
  top: 10,
  right: 12,
  cursor: 'pointer',
});
