/* eslint decipad/css-prop-named-variable: 0 */
import { FC, useCallback, useState } from 'react';
import { SidebarOpen } from '../../icons';
import {
  sidebarEllipsisStyles,
  sidebarTitleContainerStyles,
  sidebarTitleCountStyles,
  sidebarTitleFontStyles,
  sidebarTitleStyles,
  sidebarToggleStyles,
  sidebarWrapperStyles,
} from './styles';
import { EditorSidebarProps } from './types';

export const EditorSidebar: FC<EditorSidebarProps> = ({ children }) => {
  const [open, setOpen] = useState(true);
  const toggleOpen = useCallback(() => {
    setOpen(!open);
  }, [open]);
  return (
    <>
      <div css={sidebarToggleStyles} onClick={toggleOpen}>
        <SidebarOpen />
      </div>
      <div css={[sidebarWrapperStyles, !open && { width: 0 }]}>
        <div css={sidebarTitleStyles}>
          <div css={sidebarTitleContainerStyles}>
            <span css={sidebarTitleFontStyles}>Variables</span>
            <span css={sidebarTitleCountStyles}>5</span>
          </div>
          <div css={sidebarEllipsisStyles}></div>
        </div>
        {children}
      </div>
    </>
  );
};
