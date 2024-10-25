import { decodeResultBuffer } from '@decipad/compute-backend-js';
import {
  catalogDebounceTimeMs,
  catalogItems,
  groupByTab,
  NavigationSidebar as NavigationComponentSidebar,
  selectCatalogNames,
  toVar,
  useOnDragEnd,
} from '@decipad/editor-components';
import { useActiveEditor, useComputer } from '@decipad/editor-hooks';
import {
  DataTabWorkspaceResultElement,
  ELEMENT_DATA_TAB_WORKSPACE_RESULT,
  MyEditor,
} from '@decipad/editor-types';
import { onDragStartSmartRef } from '@decipad/editor-utils';
import { formatResultPreview } from '@decipad/format';
import {
  useGetNotebookByIdQuery,
  useGetWorkspaceNotebooksQuery,
  useGetWorkspacesWithSharedNotebooksQuery,
  WorkspaceNumber,
  WorkspaceSwitcherWorkspaceFragment,
} from '@decipad/graphql-client';
import { NotebookMetaActionsReturn } from '@decipad/interfaces';
import { AutocompleteName } from '@decipad/language-interfaces';
import {
  useNotebookState,
  useNotebookWithIdState,
} from '@decipad/notebook-state';
import { EditorController } from '@decipad/notebook-tabs';
import { useResolved } from '@decipad/react-utils';
import { assert } from '@decipad/utils';
import { DATA_TAB_INDEX } from 'libs/notebook-tabs/src/constants';
import { nanoid } from 'nanoid';
import { Button, cssVar, NumberCatalog as UINumberCatalog } from '@decipad/ui';
import {
  SQLBlockIntegration,
  IntegrationTypes,
} from 'libs/editor-types/src/integrations';
import { FC, useCallback, useMemo, useState } from 'react';
import { ErrorBoundary } from '@sentry/react';

type NavigationSidebarProps = {
  notebookId: string;
  workspaceId: string;
  workspaces: Array<WorkspaceSwitcherWorkspaceFragment>;
  actions: NotebookMetaActionsReturn;
};

type DefinedNavigationSidebarProps = NavigationSidebarProps & {
  controller: EditorController;
  editor: MyEditor;

  workspaceNumbers: Array<WorkspaceNumber>;
};

//
// TODO:
//
// Lots of graphql requests here. They will waterfall.
//  1. Merge them into one request that contains all the info we need.
//  2. Seperate into seperate components with difference suspense barriers.
//
// Without this, we will get a very long cascading loading animation.
//

const DefinedNavigationSidebar: FC<DefinedNavigationSidebarProps> = ({
  notebookId,
  workspaceId,
  workspaces,
  actions,
  controller,
  editor,
  workspaceNumbers,
}) => {
  const [result] = useGetWorkspacesWithSharedNotebooksQuery();
  const { data, fetching } = result;
  const isFetching = fetching || !data;

  const [wsNotebookResult] = useGetWorkspaceNotebooksQuery({
    variables: { workspaceId },
    pause: !workspaceId,
  });

  const itemsTypesForNumberCatalog = ['var'];

  const onDragStart = useMemo(
    () => editor && onDragStartSmartRef(editor),
    [editor]
  );

  const onDragEnd = useOnDragEnd();

  const computer = useComputer();

  const [setAddVariable, setEditingVariable] = useNotebookState(
    notebookId,
    (s) => [s.setAddVariable, s.setEditingVariable] as const
  );

  const catalog = useMemo(
    () => catalogItems(editor, controller),
    [editor, controller]
  );

  const items = computer.getNamesDefined$
    .useWithSelectorDebounced(
      catalogDebounceTimeMs,
      useCallback(
        (_items: AutocompleteName[]) => {
          const mappedItems = _items.map((_item) => {
            let integrationProvider;
            const elementFromBlockId = controller.findNodeById(_item.blockId!);
            if (elementFromBlockId?.integrationType) {
              const integType = (
                elementFromBlockId.integrationType as IntegrationTypes
              ).type;

              if (integType === 'mysql') {
                integrationProvider = (
                  elementFromBlockId.integrationType as SQLBlockIntegration
                ).provider;
              }
            }

            return {
              ..._item,
              blockType: elementFromBlockId?.type,
              integrationProvider,
            };
          });

          return catalog(selectCatalogNames(mappedItems).map(toVar));
        },
        [catalog, controller]
      )
    )
    .filter((item) => itemsTypesForNumberCatalog.includes(item.type));

  const sections = data?.workspaces?.find(
    (workspace) => workspace.id === workspaceId
  )?.sections;

  const [search, setSearch] = useState('');

  const filteredItems = useMemo(
    () =>
      items.filter((item) =>
        item.name.toLowerCase().includes(search.toLowerCase())
      ),
    [items, search]
  );

  const filteredNotebooks = useMemo(() => {
    const workspaceNotebooks = wsNotebookResult.data?.pads.items || [];
    return workspaceNotebooks.filter((nb) =>
      nb.name.toLowerCase().includes(search)
    );
  }, [search, wsNotebookResult.data?.pads.items]);

  const groupedItems = useMemo(
    () => groupByTab(filteredItems),
    [filteredItems]
  );

  const encodingToFormattedString = (encoding: string): Promise<string> => {
    const buffer = Buffer.from(encoding, 'base64');
    const bytes = new Uint8Array(buffer.buffer);

    return decodeResultBuffer(bytes).then((res) => formatResultPreview(res));
  };

  const toJsx = useResolved(
    useMemo(() => {
      return Promise.all(
        workspaceNumbers.map(async (workspaceNumber) => {
          return [
            workspaceNumber.id,
            workspaceNumber.name,
            await encodingToFormattedString(workspaceNumber.encoding),
          ] as const;
        })
      );
    }, [workspaceNumbers])
  );

  const isNumberInNotebook = (workspaceNumberId: string): boolean => {
    return controller.children[DATA_TAB_INDEX].children
      .filter(
        (c): c is DataTabWorkspaceResultElement =>
          c.type === ELEMENT_DATA_TAB_WORKSPACE_RESULT
      )
      .some((c) => c.workspaceResultId === workspaceNumberId);
  };

  const setWorkspaceNumber = useNotebookWithIdState(
    (s) => s.setWorkspaceNumber
  );

  const onUseNumber = (workspaceNumberId: string) => {
    const number = workspaceNumbers.find(
      (number) => number.id === workspaceNumberId
    );
    assert(number != null);

    controller.apply({
      type: 'insert_node',
      node: {
        id: nanoid(),
        type: ELEMENT_DATA_TAB_WORKSPACE_RESULT,
        workspaceResultId: number.id,
        children: [{ text: '' }],
      } satisfies DataTabWorkspaceResultElement,
      path: [DATA_TAB_INDEX, 0],
    });
  };

  return (
    <ErrorBoundary fallback={<>Could not get notebook list</>}>
      <NavigationComponentSidebar
        notebookId={notebookId}
        workspaceId={workspaceId}
        items={filteredItems}
        search={search}
        setSearch={setSearch}
        workspaces={workspaces}
        actions={actions}
        toggleAddNewVariable={setAddVariable}
        isFetching={isFetching}
        sections={sections ?? []}
        workspaceNotebooks={filteredNotebooks}
      >
        {toJsx && (
          <ul css={{ display: 'flex', flexDirection: 'column' }}>
            {toJsx.map(([id, name, preview]) => (
              <li
                key={id}
                css={{
                  backgroundColor: isNumberInNotebook(id)
                    ? cssVar('themeBackgroundDefault')
                    : 'unset',
                }}
                onClick={
                  isNumberInNotebook(id)
                    ? () => setWorkspaceNumber(id)
                    : undefined
                }
              >
                {name} {preview}
                {!isNumberInNotebook(id) && (
                  <Button onClick={() => onUseNumber(id)}>Import</Button>
                )}
              </li>
            ))}
          </ul>
        )}
        <UINumberCatalog
          items={groupedItems}
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
          editVariable={setEditingVariable}
        />
      </NavigationComponentSidebar>
    </ErrorBoundary>
  );
};

const NavigationSidebar: FC<NavigationSidebarProps> = (props) => {
  const editor = useActiveEditor();
  const controller = useNotebookWithIdState((s) => s.controller);

  const [{ data }] = useGetNotebookByIdQuery({
    variables: { id: props.notebookId },
  });

  const workspaceNumbers = data?.getPadById?.workspace?.workspaceNumbers;

  if (
    editor == null ||
    controller == null ||
    data == null ||
    workspaceNumbers == null
  ) {
    return null;
  }

  return (
    <DefinedNavigationSidebar
      {...props}
      editor={editor}
      controller={controller}
      workspaceNumbers={workspaceNumbers}
    />
  );
};

export default NavigationSidebar;

