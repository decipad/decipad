import { ComponentProps, FC } from 'react';
import { WorkspaceNotebookFragment } from '@decipad/graphql-client';
import {
  NotebookListItem,
  UINotebookList,
  useSearchBarStore,
} from '@decipad/ui';
import { useNotebookMetaActions } from '@decipad/react-contexts';
import { useFilteredNotebooks, useSearchResults } from './hooks';

type NotebookListProps = Pick<
  ComponentProps<typeof UINotebookList>,
  'onImport'
> &
  Pick<ListItemType, 'pageType'> & {
    readonly notebooks: Array<WorkspaceNotebookFragment>;
    readonly sharedNotebooks: Array<WorkspaceNotebookFragment>;
  };

type ListItemType = ComponentProps<typeof NotebookListItem>;

/**
 * Responsible for handling display and actions of notebooks.
 * It handles filtering, search, etc...
 */
export const NotebookList: FC<NotebookListProps> = ({
  notebooks,
  sharedNotebooks,
  pageType,
  onImport,
}) => {
  const actions = useNotebookMetaActions();
  const { search, status, visibility } = useSearchBarStore();
  const filteredNotebooks = useFilteredNotebooks(
    pageType,
    notebooks,
    sharedNotebooks
  );

  const searchedNotebooks = useSearchResults(
    filteredNotebooks,
    search,
    status,
    visibility
  );

  const [isSearchEmpty, notebookList] = getEmptyAndNotebooks(
    searchedNotebooks,
    filteredNotebooks,
    search
  );

  return (
    <UINotebookList onImport={onImport} isSearchEmpty={isSearchEmpty}>
      {notebookList.map((n) => (
        <li key={n.id}>
          <NotebookListItem
            id={n.id}
            pageType={pageType}
            status={(n.status as ListItemType['status']) ?? 'draft'}
            isPublic={Boolean(n.isPublic)}
            name={n.name}
            icon={(n.icon?.split('-')[0] as ListItemType['icon']) || 'Deci'}
            iconColor={
              (n.icon?.split('-')[1] as ListItemType['iconColor']) || 'Catskill'
            }
            onChangeStatus={(s) => actions.onChangeStatus(n.id, s)}
            onDelete={() => actions.onDeleteNotebook(n.id)}
            onExport={() => actions.onDownloadNotebook(n.id)}
            onExportBackups={() => actions.onDownloadNotebookHistory(n.id)}
            onMoveToSection={actions.onMoveToSection}
            onUnarchive={() => actions.onUnarchiveNotebook(n.id)}
            onDuplicate={() => actions.onDuplicateNotebook(n.id)}
          />
        </li>
      ))}
    </UINotebookList>
  );
};

/**
 * Very specific helper function to reduce amount of code in component body.
 * Returns if search bar is empty, and also which notebooks we should show.
 */
function getEmptyAndNotebooks(
  searchedNotebooks: Array<WorkspaceNotebookFragment>,
  filteredNotebooks: Array<WorkspaceNotebookFragment>,
  search: string
): [boolean, Array<WorkspaceNotebookFragment>] {
  const isSearchEmpty =
    search.trim().length > 0 && searchedNotebooks.length === 0;

  const notebooks =
    search.trim().length === 0 || searchedNotebooks.length === 0
      ? filteredNotebooks
      : searchedNotebooks;

  return [isSearchEmpty, notebooks];
}
