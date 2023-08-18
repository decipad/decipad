import { ClientEventsContext } from '@decipad/client-events';
import { AutocompleteName } from '@decipad/computer';
import { onDragStartSmartRef } from '@decipad/editor-utils';
import {
  useComputer,
  useDeciEditorContextProvider,
} from '@decipad/react-contexts';
import {
  Button,
  InputField,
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
import { notebooks } from '@decipad/routing';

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
          onCreateScenario={onCreateScenario}
        />
      </UIEditorSidebar>
    </ErrorBoundary>
  );
}

interface UIScenariosProps {
  readonly scenarios: Array<NotebookSnapshotFragment>;
  readonly notebookId: string;
  readonly onCreateScenario: (name: string) => void;
}

const UIScenarios: FC<UIScenariosProps> = ({
  notebookId,
  scenarios,
  onCreateScenario,
}) => {
  const [scenarioName, setScenarioName] = useState('');

  return (
    <ScenarioList>
      <div>
        Create new scenarios.
        <label>Scenario Name</label>
        <InputField
          value={scenarioName}
          onChange={setScenarioName}
          size="small"
        />
        <Button type="primary" onClick={() => onCreateScenario(scenarioName)}>
          Create
        </Button>
      </div>
      <ul>
        {scenarios.map((s) => (
          <li key={s.id}>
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
          </li>
        ))}
      </ul>
    </ScenarioList>
  );
};

const ScenarioList = styled.div({
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',

  ul: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },

  li: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  'div:first-of-type': {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
});
