import { Children, ComponentProps, FC, ReactNode, useMemo } from 'react';
import { WorkspaceNotebookFragment } from '@decipad/graphql-client';
import {
  DragAndDropImportNotebook,
  NotebookListItem,
  notebookList,
  smallScreenQuery,
} from '@decipad/ui';
import styled from '@emotion/styled';
import { useNotebookMetaActions } from '@decipad/react-contexts';
import { useParams } from 'react-router-dom';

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
 * Handles the filtering of notebooks.
 */
function useFilteredNotebooks(
  pageType: ListItemType['pageType'],
  notebooks: Array<WorkspaceNotebookFragment>,
  sharedNotebooks: Array<WorkspaceNotebookFragment>
) {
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
  const filteredNotebooks = useFilteredNotebooks(
    pageType,
    notebooks,
    sharedNotebooks
  );

  return (
    <UINotebookList onImport={onImport}>
      {filteredNotebooks.map((n) => (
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
            onChangeStatus={(status) => actions.onChangeStatus(n.id, status)}
            onDelete={() => actions.onDeleteNotebook(n.id)}
            onExport={() => actions.onDownloadNotebook(n.id)}
            onExportBackups={() => actions.onDownloadNotebookHistory(n.id)}
            onMoveToSection={actions.onMoveToSection}
            onUnarchive={() => actions.onUnarchiveNotebook(n.id)}
          />
        </li>
      ))}
    </UINotebookList>
  );
};

type UINotebookListProps = NonNullable<
  Pick<ComponentProps<typeof DragAndDropImportNotebook>, 'onImport'>
> & {
  readonly children: ReactNode;
};

export const UINotebookList: FC<UINotebookListProps> = ({
  onImport,
  children,
}) => {
  return (
    <NotebookWrapper>
      <DragAndDropImportNotebook onImport={onImport} enabled>
        {Children.count(children) > 0 ? (
          <NotebookListWrapper>
            <ol className="notebookList">{children}</ol>
          </NotebookListWrapper>
        ) : null}
      </DragAndDropImportNotebook>
    </NotebookWrapper>
  );
};

const NotebookWrapper = styled.div({
  padding: `2px ${notebookList.horizontalPadding}`,
  display: 'grid',
  [smallScreenQuery]: {
    paddingTop: '16px',
  },
});

const NotebookListWrapper = styled.div({
  alignSelf: 'start',
  paddingTop: '2px',
});
