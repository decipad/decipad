import { FC } from 'react';

export interface NavigationSidebarProps {
  readonly notebookId: string;
}

const NavigationSidebar: FC<NavigationSidebarProps> = ({ notebookId }) => {
  return <p>{notebookId}</p>;
};

export default NavigationSidebar;
