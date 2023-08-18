import { ClientEventsContext } from '@decipad/client-events';
import { AutocompleteName } from '@decipad/computer';
import { onDragStartSmartRef } from '@decipad/editor-utils';
import {
  useComputer,
  useDeciEditorContextProvider,
} from '@decipad/react-contexts';
import {
  Button,
  SlashCommandsMenu,
  EditorSidebar as UIEditorSidebar,
  NumberCatalog as UINumberCatalog,
} from '@decipad/ui';
import { ErrorBoundary } from '@sentry/react';
import {
  ComponentProps,
  FC,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { execute } from '../utils/slashCommands';
import { useOnDragEnd } from '../utils/useDnd';
import { catalogItems } from './catalogItems';
import { selectCatalogNames } from './selectCatalogNames';
import { toVar } from './toVar';
import { CatalogItems } from './types';
import { NotebookSnapshotFragment } from '@decipad/graphql-client';
import styled from '@emotion/styled';
import { notebooks, useRouteParams } from '@decipad/routing';

const catalogDebounceTimeMs = 1_000;

type EditorSidebarControls = Pick<
  ComponentProps<typeof UIEditorSidebar>,
  'sidebarTab' | 'setSidebarTab' | 'sidebarOpen' | 'setSidebarOpen'
> &
  Pick<
    ComponentProps<typeof UIScenarios>,
    'notebookId' | 'scenarios' | 'onCreateScenario'
  >;

export function EditorSidebar({
  scenarios,
  notebookId,
  onCreateScenario,
  ...props
}: EditorSidebarControls) {
  const editor = useDeciEditorContextProvider();
  const onDragStart = useMemo(
    () => editor && onDragStartSmartRef(editor),
    [editor]
  );
  const onDragEnd = useOnDragEnd();

  const computer = useComputer();

  const clientEvent = useContext(ClientEventsContext);

  const { scenario } = useRouteParams(notebooks({}).notebook);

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
          path: elementPath.slice(0, 1),
          command,
          deleteBlock: false,
          getAvailableIdentifier:
            computer.getAvailableIdentifier.bind(computer),
        });
      }
      clientEvent({
        type: 'action',
        action: 'sidebar block add',
        props: { command },
      });
    },
    [clientEvent, computer, editor]
  );

  const [search, setSearch] = useState('');
  const [filteredItems, setFilteredItems] = useState<CatalogItems>([]);

  useEffect(() => {
    // Filter the items array based on the filter value
    const filtered = items.filter((item) =>
      item.name.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredItems(filtered);
  }, [items, search]);

  return (
    <ErrorBoundary fallback={<></>}>
      <UIEditorSidebar
        {...props}
        items={filteredItems}
        search={search}
        setSearch={setSearch}
      >
        <UINumberCatalog
          items={filteredItems}
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
        />
        <SlashCommandsMenu
          variant="inline"
          onExecute={myOnExec}
          search={search}
        />
        <UIScenarios
          scenarios={scenarios}
          notebookId={notebookId}
          scenarioId={scenario}
          onCreateScenario={onCreateScenario}
        />
      </UIEditorSidebar>
    </ErrorBoundary>
  );
}

interface UIScenariosProps {
  readonly scenarios: Array<NotebookSnapshotFragment>;
  readonly notebookId: string;
  readonly scenarioId: string | undefined;
  readonly onCreateScenario: (name: string) => void;
}

const UIScenarios: FC<UIScenariosProps> = ({
  notebookId,
  scenarioId,
  scenarios,
  onCreateScenario,
}) => {
  const scenarioNameRef = useRef<HTMLInputElement>(null);

  return (
    <ScenarioList>
      <div>
        Ayo, create a new snapshot
        <input type="text" ref={scenarioNameRef} />
        <Button
          type="primary"
          onClick={() => onCreateScenario(scenarioNameRef.current?.value ?? '')}
        >
          Create
        </Button>
      </div>
      {scenarioId && (
        <Button
          onClick={() =>
            onCreateScenario(
              scenarios.find((s) => s.id === scenarioId)?.snapshotName || ''
            )
          }
        >
          Update Scenario
        </Button>
      )}
      {scenarios.map((s) => (
        <div key={s.id}>
          {s.snapshotName}
          <div>
            <Button
              type="primary"
              onClick={() => {
                navigator.clipboard.writeText(
                  new URL(
                    notebooks({}).notebook({
                      notebook: {
                        id: notebookId,
                        name: undefined,
                      },
                      scenario: s.id,
                    }).$,
                    window.location.origin
                  ).toString()
                );
              }}
            >
              Copy
            </Button>
          </div>
        </div>
      ))}
    </ScenarioList>
  );
};

const ScenarioList = styled.div({
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
  div: {
    display: 'flex',
  },
});
