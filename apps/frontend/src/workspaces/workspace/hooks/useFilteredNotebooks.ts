import { ComponentProps, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { WorkspaceNotebookFragment } from '@decipad/graphql-client';
import { NotebookListItem } from '@decipad/ui';

/**
 * Handles the filtering of notebooks.
 */
export function useFilteredNotebooks(
  pageType: ComponentProps<typeof NotebookListItem>['pageType'],
  notebooks: Array<WorkspaceNotebookFragment>,
  sharedNotebooks: Array<WorkspaceNotebookFragment>
): Array<WorkspaceNotebookFragment> {
  const params = useParams();

  const filteredNotebooks = useMemo<Array<WorkspaceNotebookFragment>>(() => {
    switch (pageType) {
      case 'workspace':
        return notebooks.filter((n) => !n.archived);
      case 'archived':
        return notebooks.filter((n) => n.archived);
      case 'shared':
        return sharedNotebooks;
      case 'section':
        return notebooks.filter((n) => n.section?.id === params.sectionId);
      default:
        return [];
    }
  }, [notebooks, params.sectionId, sharedNotebooks, pageType]);

  return filteredNotebooks;
}
