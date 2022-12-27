import { NotebookQS } from '@decipad/ui';
import { exportNotebook } from './exportNotebook';
import { parseIconColorFromIdentifier } from './parseIconColorFromIdentifier';

export const makeIcons = (notebook: any) => {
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

export const filterPads =
  (page: 'archived' | 'workspace' | 'section', query: NotebookQS) =>
  (notebook: any) => {
    const { visibility, status } = query;
    const archived = page === 'archived';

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
