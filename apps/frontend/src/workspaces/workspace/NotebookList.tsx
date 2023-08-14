import { Children, ComponentProps, FC, ReactNode, useMemo } from 'react';
import { WorkspaceNotebookFragment } from '@decipad/graphql-client';
import {
  DashboardDialogCTA,
  DragAndDropImportNotebook,
  NotebookListItem,
  cssVar,
  dashboard,
  notebookList,
  smallScreenQuery,
  useSearchBarStore,
} from '@decipad/ui';
import styled from '@emotion/styled';
import { useNotebookMetaActions } from '@decipad/react-contexts';
import { useParams } from 'react-router-dom';
import searchQuery from 'search-query-parser';
import Fuse from 'fuse.js';
import { Generic, Info } from 'libs/ui/src/icons';

type NotebookListProps = Pick<
  ComponentProps<typeof UINotebookList>,
  'onImport'
> &
  Pick<ListItemType, 'pageType'> & {
    readonly notebooks: Array<WorkspaceNotebookFragment>;
    readonly sharedNotebooks: Array<WorkspaceNotebookFragment>;
  };

type ListItemType = ComponentProps<typeof NotebookListItem>;

const searchQueryOptions = {
  tokenize: true,
  keywords: ['status', 'visibility'],
};

function normalizeSearchText(text: string[] | string | undefined) {
  return text ? (Array.isArray(text) ? text : [text]) : [];
}

export function parseSearchInput(
  query: string
): [include: string[], exclude?: string[]] {
  const parsedSearchQS = searchQuery.parse(query, searchQueryOptions);
  if (typeof parsedSearchQS === 'string') return [[query]];
  const { text, exclude } = parsedSearchQS;
  const ExcText = exclude?.text as string;
  return [normalizeSearchText(text), normalizeSearchText(ExcText)];
}

export const ColorStatusNames = {
  draft: 'Draft',
  review: 'Review',
  approval: 'Approval',
  done: 'Done',
} as const;
export type TColorStatus = keyof typeof ColorStatusNames;
export const TColorKeys = Object.keys(ColorStatusNames);

export function acceptableStatus(
  status: (string | null)[] | never[]
): Fuse.Expression[] {
  const noNulls = status.filter((x) => x !== null) as string[];
  const statuses = noNulls
    .filter((st) => TColorKeys.includes(st))
    .map((st) => {
      return { status: st };
    });
  if (statuses.length > 0) return [{ $or: statuses }];
  return [];
}

export function acceptableVisibility(visibility: string): Fuse.Expression[] {
  if (visibility === 'public') {
    return [{ isPublic: 'true' }];
  }
  if (visibility === 'private') {
    return [{ $or: [{ isPublic: 'false' }, { isPublic: 'null' }] }];
  }
  return [];
}

export function buildFuseQuery({
  include,
  exclude,
  params,
}: {
  include: string[];
  exclude: string[];
  params?: Fuse.Expression[];
}): Fuse.Expression {
  /*
  trick to show all instead of none
  if (include.length === 0) {
    return { name: '!1234567890' };
  }
  */
  const textPart: Fuse.Expression = {
    $or: [{ name: include.join(' ') }],
  };
  const paramPart: Fuse.Expression[] = params ? [...params] : [];
  const excludePart: Fuse.Expression[] = exclude.map((e) => {
    return { name: `!${e}` };
  });
  const fullQuery = {
    $and: [textPart, ...paramPart, ...excludePart],
  };
  return fullQuery as Fuse.Expression;
}

/**
 * Handles the filtering of notebooks.
 */
function useFilteredNotebooks(
  pageType: ListItemType['pageType'],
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

/**
 * Searches using `fuse.js` through notebooks, and returns filtered notebooks.
 */
function useSearchResults(
  notebooks: Array<WorkspaceNotebookFragment>,
  search: string,
  status: string[],
  visibility: string
): Array<WorkspaceNotebookFragment> {
  const fuse = useMemo(
    () =>
      new Fuse(notebooks, {
        minMatchCharLength: 1,
        useExtendedSearch: true,
        keys: ['name', 'isPublic', 'status'],
      }),
    [notebooks]
  );

  const searchResults = useMemo(() => {
    const [include, exclude] = parseSearchInput(search);
    const params = [
      ...acceptableStatus(status),
      ...acceptableVisibility(visibility),
    ].flat();
    const query = buildFuseQuery({
      include,
      exclude: exclude || [],
      params: params.filter((a) => a !== undefined),
    });
    return fuse.search(query).map((n) => n.item);
  }, [search, status, visibility, fuse]);

  return searchResults;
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

  const isSearchEmpty =
    search.trim().length > 0 && searchedNotebooks.length === 0;

  const no =
    search.trim().length === 0 || searchedNotebooks.length === 0
      ? filteredNotebooks
      : searchedNotebooks;

  return (
    <UINotebookList onImport={onImport} isSearchEmpty={isSearchEmpty}>
      {no.map((n) => (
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
          />
        </li>
      ))}
    </UINotebookList>
  );
};

type UINotebookListProps = NonNullable<
  Pick<ComponentProps<typeof DragAndDropImportNotebook>, 'onImport'>
> & {
  // Did the search from searchbar return nothing?
  readonly isSearchEmpty: boolean;
  readonly children: ReactNode;
};

export const UINotebookList: FC<UINotebookListProps> = ({
  isSearchEmpty,
  onImport,
  children,
}) => (
  <NotebookWrapper>
    <DragAndDropImportNotebook onImport={onImport} enabled>
      <NotebookListWrapper>
        {Children.count(children) > 0 ? (
          <>
            {isSearchEmpty && (
              <NoSearchWarning>
                <div>
                  <Info />
                </div>
                <span data-testid="no-correct-search-result">
                  None of your notebooks matches your search, so we are showing
                  all notebooks that match your filters.
                </span>
              </NoSearchWarning>
            )}
            <ol className="notebookList">{children}</ol>
          </>
        ) : (
          <DashboardCTAWrapper>
            <DashboardDialogCTA
              icon={<Generic />}
              primaryText="No documents to list"
              secondaryText="When you create a document they will show up here"
            />
          </DashboardCTAWrapper>
        )}
      </NotebookListWrapper>
    </DragAndDropImportNotebook>
  </NotebookWrapper>
);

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

const NoSearchWarning = styled.div({
  padding: '16px',
  display: 'flex',
  whiteSpace: 'nowrap',
  backgroundColor: cssVar('backgroundDefault'),
  borderRadius: '8px',
  justifyContent: 'center',
  alignItems: 'center',
  gap: '8px',
});

const DashboardCTAWrapper = styled.div({
  display: 'flex',
  flexDirection: 'column',
  flexWrap: 'nowrap',
  alignContent: 'space-around',
  justifyContent: 'space-around',
  alignItems: 'center',
  height: `calc(100%-${dashboard.CTAHeight})`,
});
