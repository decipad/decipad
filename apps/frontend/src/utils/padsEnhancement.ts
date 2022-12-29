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
  ({
    page,
    visibility,
    status,
  }: {
    page: 'archived' | 'workspace' | 'section';
    visibility: string;
    status: string[];
  }) =>
  (notebook: any) => {
    const archived = page === 'archived';

    return (
      (!archived ? notebook.archived !== true : true) &&
      (archived ? notebook.archived === true : true) &&
      (visibility === 'public' ? notebook.isPublic === true : true) &&
      (visibility === 'private' ? notebook.isPublic !== true : true) &&
      (status.length > 0 && notebook.status
        ? status.includes(notebook.status)
        : true)
    );
  };
