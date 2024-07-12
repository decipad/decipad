import { ClientEventsContext } from '@decipad/client-events';
import { useComputer } from '@decipad/editor-hooks';
import {
  SIDEBAR_KINDS,
  SIDEBAR_MARKS,
  type MyEditor,
  type MyNode,
  type SlashCommand,
} from '@decipad/editor-types';
import { onDragStartSmartRef } from '@decipad/editor-utils';
import { type AutocompleteName } from '@decipad/language-interfaces';
import { useNotebookMetaData } from '@decipad/react-contexts';
import {
  SlashCommandsMenu,
  EditorSidebar as UIEditorSidebar,
  NumberCatalog as UINumberCatalog,
} from '@decipad/ui';
import { ErrorBoundary } from '@sentry/react';
import { getNodeEntries, isElement } from '@udecode/plate-common';
import type { FC } from 'react';
import { useCallback, useContext, useMemo, useState } from 'react';
import { Path } from 'slate';
import { execute } from '../utils/slashCommands';
import { useOnDragEnd } from '../utils/useDnd';
import { catalogItems } from './catalogItems';
import { groupByTab } from './groupByTab';
import { selectCatalogNames } from './selectCatalogNames';
import { toVar } from './toVar';

const catalogDebounceTimeMs = 1_000;

interface EditorSidebarProps {
  editor: MyEditor;
}

export const EditorSidebar: FC<EditorSidebarProps> = ({ editor }) => {
  console.log('render');
  const notebookMetaData = useNotebookMetaData();

  const onDragStart = useMemo(
    () => editor && onDragStartSmartRef(editor),
    [editor]
  );
  const onDragEnd = useOnDragEnd();

  const computer = useComputer();

  const clientEvent = useContext(ClientEventsContext);

  const catalog = useMemo(() => editor && catalogItems(editor), [editor]);
  const items = computer.getNamesDefined$.useWithSelectorDebounced(
    catalogDebounceTimeMs,
    useCallback(
      (_items: AutocompleteName[]) => {
        return catalog ? catalog(selectCatalogNames(_items).map(toVar)) : [];
      },
      [catalog]
    )
  );

  const myOnExec = useCallback(
    (command: string) => {
      const elementPath =
        editor &&
        (editor.selection?.anchor.path || [editor.children.length - 1]);

      if (elementPath) {
        execute({
          editor,
          computer,
          path: elementPath.slice(0, 1),
          command: command as SlashCommand,
          deleteBlock: false,
          getAvailableIdentifier:
            computer.getAvailableIdentifier.bind(computer),
        });
      }
      clientEvent({
        segmentEvent: {
          type: 'action',
          action: 'sidebar block add',
          props: { command },
        },
      });
    },
    [clientEvent, computer, editor]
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

  const pathContainsSelection = (path: Path) => {
    const { selection } = editor;
    if (!selection) {
      return false;
    }
    return [selection.anchor, selection.focus].every(
      ({ path: selectionPath }) =>
        Path.equals(path, selectionPath) || Path.isAncestor(path, selectionPath)
    );
  };

  const nodeHasSidebarControls = (node: MyNode) => {
    console.log(node);
    if (isElement(node)) {
      return SIDEBAR_KINDS.includes(node.type);
    }

    return SIDEBAR_MARKS.some((mark) => mark in node);
  };

  const selectedNodes = [...getNodeEntries(editor)].filter(([node, path]) => {
    console.log({
      node,
      path,
      pcs: pathContainsSelection(path),
      nhsc: nodeHasSidebarControls(node),
    });
    return pathContainsSelection(path) && nodeHasSidebarControls(node);
  });

  console.log(selectedNodes);

  return (
    <ErrorBoundary fallback={<></>}>
      <UIEditorSidebar
        items={filteredItems}
        search={search}
        setSearch={setSearch}
        {...notebookMetaData}
      >
        <UINumberCatalog
          items={groupedItems}
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
        />
        <SlashCommandsMenu
          variant="inline"
          onExecute={myOnExec}
          search={search}
        />
      </UIEditorSidebar>
    </ErrorBoundary>
  );
};
