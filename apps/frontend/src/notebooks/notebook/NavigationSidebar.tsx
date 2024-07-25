import { NavigationSidebar as NavigationComponentSidebar } from '@decipad/editor-components';
import { FC } from 'react';

export interface NavigationSidebarProps {
  readonly notebookId: string;
  readonly workspaceId: string;
}

const NavigationSidebar: FC<NavigationSidebarProps> = ({
  notebookId,
  workspaceId,
}) => {
  return (
    <NavigationComponentSidebar
      notebookId={notebookId}
      workspaceId={workspaceId}
    />
  );
};

export default NavigationSidebar;
