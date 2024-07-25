import { NavigationSidebar as NavigationComponentSidebar } from '@decipad/editor-components';
import { FC } from 'react';

export interface NavigationSidebarProps {
  readonly notebookId: string;
}

const NavigationSidebar: FC<NavigationSidebarProps> = ({ notebookId }) => {
  return <NavigationComponentSidebar>{notebookId}</NavigationComponentSidebar>;
};

export default NavigationSidebar;
