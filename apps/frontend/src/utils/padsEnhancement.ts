import { ColorStatus, NotebookQS } from '@decipad/ui';
import { ComponentProps } from 'react';
import { exportNotebook } from './exportNotebook';
import { parseIconColorFromIdentifier } from './parseIconColorFromIdentifier';

export interface Notebook {
  id: string;
  title?: string;
  icon?: string;
  status?: ComponentProps<typeof ColorStatus>['name'];
  createdAt: string;
  archived?: boolean;
  isPublic?: boolean;
}

export const makeIcons = (notebook: Notebook) => {
  const { icon = 'Rocket', iconColor = 'Catskill' } =
    parseIconColorFromIdentifier(notebook?.icon);
  const status: string = notebook?.status || 'draft';
  return {
    ...notebook,
    icon,
    iconColor,
    status,
    onExport: exportNotebook(notebook.id),
    creationDate: new Date(notebook.createdAt),
  };
};

export const filterPads = (query: NotebookQS) => (notebook: Notebook) => {
  const { archived, visibility, status } = query;
  return (
    (!archived ? notebook.archived !== true : true) &&
    (archived ? notebook.archived === true : true) &&
    (visibility.includes('public') ? notebook.isPublic === true : true) &&
    (visibility.includes('private') ? notebook.isPublic !== true : true) &&
    (status.length > 0 && notebook.status
      ? status.includes(notebook.status)
      : true)
  );
};
