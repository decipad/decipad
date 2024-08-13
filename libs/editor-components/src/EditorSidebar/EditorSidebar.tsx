import { ClientEventsContext } from '@decipad/client-events';
import { useComputer } from '@decipad/editor-hooks';
import { type MyEditor, type SlashCommand } from '@decipad/editor-types';
import { onDragStartSmartRef } from '@decipad/editor-utils';
import { type AutocompleteName } from '@decipad/language-interfaces';
import { useNotebookState } from '@decipad/notebook-state';
import { EditorController } from '@decipad/notebook-tabs';
import { useNotebookMetaData } from '@decipad/react-contexts';
import {
  SlashCommandsMenu,
  EditorSidebar as UIEditorSidebar,
  NumberCatalog as UINumberCatalog,
} from '@decipad/ui';
import { ErrorBoundary } from '@sentry/react';
import type { FC } from 'react';
import { useCallback, useContext, useMemo, useState } from 'react';
import { catalogDebounceTimeMs } from '../utils';
import { catalogItems } from '../utils/catalogItems';
import { groupByTab } from '../utils/groupByTab';
import { selectCatalogNames } from '../utils/selectCatalogNames';
import { execute } from '../utils/slashCommands';
import { toVar } from '../utils/toVar';
import { useOnDragEnd } from '../utils/useDnd';
import { ContextualSidebar } from './TODO-move-me/ContextualSidebar';

interface EditorSidebarProps {
  notebookId: string;
  editor: MyEditor;
  controller: EditorController;
}

export const EditorSidebar: FC<EditorSidebarProps> = ({
  notebookId,
  editor,
  controller,
}) => {
  const notebookMetaData = useNotebookMetaData();

  const onDragStart = useMemo(
    () => editor && onDragStartSmartRef(editor),
    [editor]
  );
  const onDragEnd = useOnDragEnd();

  const computer = useComputer();

  const clientEvent = useContext(ClientEventsContext);

  const [setAddVariable, setEditingVariable] = useNotebookState(
    notebookId,
    (s) => [s.setAddVariable, s.setEditingVariable] as const
  );

  const catalog = useMemo(
    () => editor && catalogItems(editor, controller),
    [editor, controller]
  );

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
          toggleAddNewVariable={setAddVariable}
          editVariable={setEditingVariable}
        />
        <SlashCommandsMenu
          variant="inline"
          onExecute={myOnExec}
          search={search}
        />
        <ContextualSidebar />
      </UIEditorSidebar>
    </ErrorBoundary>
  );
};
