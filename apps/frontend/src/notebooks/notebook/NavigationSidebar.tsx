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
import { MyEditor } from '@decipad/editor-types';
import { onDragStartSmartRef } from '@decipad/editor-utils';
import { formatResultPreview } from '@decipad/format';
import {
  useGetNotebookByIdQuery,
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
import { Button, NumberCatalog as UINumberCatalog } from '@decipad/ui';
import { assert } from '@decipad/utils';
import { FC, useCallback, useMemo, useState } from 'react';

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

const DefinedNavigationSidebar: FC<DefinedNavigationSidebarProps> = ({
  notebookId,
  workspaceId,
  workspaces,
  actions,
  editor,
  controller,
  workspaceNumbers,
}) => {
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

  const items = computer.getNamesDefined$.useWithSelectorDebounced(
    catalogDebounceTimeMs,
    useCallback(
      (_items: AutocompleteName[]) => {
        return catalog(selectCatalogNames(_items).map(toVar));
      },
      [catalog]
    )
  );

  const [search, setSearch] = useState('');

  const filteredItems = useMemo(
    () =>
      items.filter((item) =>
        item.name.toLowerCase().includes(search.toLowerCase())
      ),
    [items, search]
  );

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

  const onUseNumber = (workspaceNumberId: string) => {
    const number = workspaceNumbers.find(
      (number) => number.id === workspaceNumberId
    );
    assert(number != null);
  };

  return (
    <NavigationComponentSidebar
      notebookId={notebookId}
      workspaceId={workspaceId}
      items={filteredItems}
      search={search}
      setSearch={setSearch}
      workspaces={workspaces}
      actions={actions}
      toggleAddNewVariable={setAddVariable}
    >
      {toJsx && (
        <ul css={{ display: 'flex', flexDirection: 'column' }}>
          {toJsx.map(([id, name, preview]) => (
            <li>
              {name} {preview}
              <Button onClick={() => onUseNumber(id)}>Import</Button>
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

