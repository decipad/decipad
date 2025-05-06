import { useComputer } from '@decipad/editor-hooks';
import {
  DATA_TAB_INDEX,
  ELEMENT_INTEGRATION,
  ELEMENT_TABLE_COLUMN_FORMULA,
  IntegrationTypes,
  TableColumnFormulaElement,
} from '@decipad/editor-types';
import { Result } from '@decipad/language-interfaces';
import {
  EmptyNameException,
  FormulaEditorValue,
  SetIntegrationState,
  useIntegration,
  useIntegrationSelector,
  useNotebookWithIdState,
} from '@decipad/notebook-state';
import {
  CodeResult,
  CodeVariableDefinition,
  ConditionalResult,
  EditorBlock,
  EmptyDataSetList,
  Button as OldButton,
} from '@decipad/ui';
import {
  createPlateEditor,
  getNodeString,
  Plate,
  PlateContent,
  PlateEditor,
} from '@udecode/plate-common';
import { dataTabIntegration } from 'libs/routing/src/notebooks';
import {
  Children,
  FC,
  ReactNode,
  useMemo,
  useEffect,
  useSyncExternalStore,
  Suspense,
} from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useRouteParams } from 'typesafe-routes/react-router';
import { useNotebookRoute } from '@decipad/routing';
import { useGetNotebookMetaQuery } from '@decipad/graphql-client';
import {
  Connection,
  ConnectionTable,
  SidebarPreviewActions,
  useDataLake,
  useOnBeforeCreateIntegration,
} from '@decipad/editor-integrations';
import { assert, noop } from '@decipad/utils';
import { filter } from 'rxjs';
import { CSVRunner, SQLRunner } from '@decipad/notebook-tabs';
import { nanoid } from 'nanoid';
import { TableColumnFormula } from 'libs/editor-table/src/components';
import { decorateCode } from '@decipad/editor-utils';
import {
  createAutoCompleteMenuPlugin,
  createSmartRefPlugin,
} from '@decipad/editor-plugins';
import { Computer } from '@decipad/computer-interfaces';
import { DataItem, DataItemColumn } from 'libs/ui/src/ui/data-item';
import { Add, Code, Table } from 'libs/ui/src/icons';
import { getIconComponentForType } from 'libs/ui/src/utils/icons';
import { ArrowLeft, Database, Plus } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'libs/ui/src/ui/dropdown-menu';
import { Button } from 'libs/ui/src/ui/button';
import { Input } from 'libs/ui/src/ui/input';
import { Badge } from 'libs/ui/src/ui/badge';
import DataSetActions from './DataSetActions';
import { useToast } from '@decipad/toast';
import { cn } from 'libs/lib/utils';

type FormulaEditorProps = {
  isEditing?: boolean;
  formulas: Array<TableColumnFormulaElement>;
  editor?: SetIntegrationState['formulaEditor'];
};

type FCWithChildren = FC<{ children?: ReactNode }>;

export const createFormulaEditor = (
  computer: Computer
): PlateEditor<FormulaEditorValue> => {
  return createPlateEditor<FormulaEditorValue, PlateEditor<FormulaEditorValue>>(
    {
      plugins: [
        {
          key: ELEMENT_TABLE_COLUMN_FORMULA,
          isElement: true,
          component: TableColumnFormula,
          decorate: decorateCode(computer, ELEMENT_TABLE_COLUMN_FORMULA),
        },
        createAutoCompleteMenuPlugin(),
        createSmartRefPlugin(),
      ],
    }
  );
};

const FormulaEditor: FC<FormulaEditorProps> = ({
  editor,
  isEditing = false,
  formulas,
}) => {
  return (
    <Plate readOnly={!isEditing} editor={editor} initialValue={formulas}>
      <PlateContent />
    </Plate>
  );
};

export const IntegrationRoute: FC = () => {
  const { integration } = useRouteParams(dataTabIntegration);

  const computer = useComputer();
  const controller = useNotebookWithIdState((s) => s.controller);

  const result = computer.getBlockIdResult$.use(integration)?.result;

  if (result == null || controller == null) {
    return <>Not quite what we expected</>;
  }

  const integrationBlock = controller.findNodeById(integration);
  if (
    integrationBlock == null ||
    integrationBlock.type !== ELEMENT_INTEGRATION
  ) {
    return <>Could not find this integration block</>;
  }

  const [varName, ...formulas] = integrationBlock.children;

  return (
    <div className="w-full flex flex-col gap-2 overflow-auto bg-background rounded-2xl p-3">
      <div>
        <CodeVariableDefinition
          empty={false}
          contentEditable={false}
          onCancelGenerateName={() => {}}
          onGenerateName={async () => {}}
          type={result.type}
        >
          {getNodeString(varName)}
        </CodeVariableDefinition>
      </div>
      {result.type.kind === 'table' ? (
        <>
          <FormulaEditor formulas={formulas} />
          <ConnectionTable
            type="static"
            tableResult={result as Result.Result<'table'>}
            hiddenColumns={[]}
          />
        </>
      ) : (
        <CodeResult {...result} />
      )}
    </div>
  );
};

const Integration: FC<
  { integration: IntegrationTypes.IntegrationBlock } & {
    actions?: ReactNode;
  }
> = ({ integration, actions }) => {
  const computer = useComputer();

  const [varName] = integration.children;
  const result = computer.getBlockIdResult$.use(integration.id)?.result;

  const columnTypes =
    result?.type.kind === 'table' ? result.type.columnTypes : [];

  const Icon = getIconComponentForType(result?.type.kind);

  return (
    <>
      <DataItem
        className="w-full"
        title={getNodeString(varName)}
        description={''}
        icon={<Icon width={16} height={16} />}
        columns={
          result?.type.kind === 'table' ? (
            result?.type.columnNames.map((columnName, index) => (
              <DataItemColumn key={columnName} type={columnTypes[index].kind}>
                {columnName}
              </DataItemColumn>
            ))
          ) : (
            <DataItemColumn
              key={result?.type.kind}
              type={result?.type.kind || 'anything'}
            >
              {result?.type.kind}
            </DataItemColumn>
          )
        }
        actions={actions}
      />
    </>
  );
};

export const useControllerIntegrations =
  (): Array<IntegrationTypes.IntegrationBlock> => {
    const controller = useNotebookWithIdState((s) => s.controller);

    //
    // ok ok, hear me out.
    //
    // JSON.stringify??? Yeah probably not good. HOWEVER. mapping over controller children like this does mean we get a unique
    // array each time, and we need some way to memoise.
    //
    // This is probably a job for simple useEffect and useState combined. But this isn't _that_ bad.
    // Otherwise I'd need a more clever memo. Which you know, should be developed.
    //

    const integrations = useSyncExternalStore(
      (listener) => {
        if (controller == null) {
          return noop;
        }

        const sub = controller.events
          .pipe(
            filter((e) => {
              return e.type === 'data-tab-change';
            })
          )
          .subscribe(listener);
        return () => sub.unsubscribe();
      },
      () =>
        JSON.stringify(
          controller?.children[DATA_TAB_INDEX].children.filter(
            (c) => c.type === ELEMENT_INTEGRATION
          ) ?? []
        )
    );

    return JSON.parse(integrations);
  };

export const DataModeIntegrationList: FC = () => {
  const integrations = useControllerIntegrations();
  const onStart = useIntegrationSelector((s) => s.onStart);
  const { notebookId } = useNotebookRoute();
  const computer = useComputer();
  const nav = useNavigate();
  const integrationsCount = integrations.length;

  const [deleteContextItem, setContextItem] = useNotebookWithIdState(
    (s) => [s.deleteContextItem, s.setContextItem] as const
  );

  useEffect(() => {
    setContextItem(
      'data-mode',

      `# Data Mode list`
    );

    // Delete the context item when the component unmounts
    return () => deleteContextItem('data-mode');
  }, [integrations, setContextItem, deleteContextItem]);

  return (
    <>
      <DataModeListHeader numberOfIntegrations={integrationsCount} />
      {integrations.map((integration) => (
        <EditorBlock
          key={integration.id}
          blockKind="live"
          isReadOnly={false}
          AddNewLine={null}
          DragHandle={null}
          ContextualActions={null}
        >
          <div
            className="w-full cursor-pointer"
            onClick={() => {
              onStart(
                notebookId,
                computer,
                integration,
                createFormulaEditor(computer)
              );
              nav('create');
            }}
          >
            <Integration
              integration={integration}
              actions={
                <DataSetActions
                  integrationId={integration.id}
                  isInDataCreateMode={false}
                />
              }
            />
          </div>
        </EditorBlock>
      ))}
    </>
  );
};

const SetStartedIntegration: FC = () => {
  const integration = useIntegration();
  assert(integration.type === 'set');

  const computer = useComputer();
  const result = computer.getBlockIdResult$.use(integration.id);

  if (result == null || result.type === 'identified-error') {
    return (
      <div className="flex flex-col gap-4 h-full">
        <DataModeCreateHeader />
        <div className="flex flex-col gap-1 items-center bg-slate-50/40 border border-dashed border-slate-200 rounded-xl flex-1 justify-center">
          <div className="flex justify-center items-center h-10 w-10 bg-slate-100 rounded-xl">
            <Table width={20} height={20} />
          </div>
          <h3 className="font-medium text-sm pt-2">Empty Dataset</h3>
          <p className="text-textSubtle text-[13px] max-w-[360px] text-center pb-8">
            A dataset is a collection of related data that you can analyze,
            visualize, and transform to uncover valuable business insights.
          </p>
        </div>
      </div>
    );
  } else {
    return (
      <div className="flex flex-col gap-4 h-full">
        <DataModeCreateHeader />
        <ConditionalResult
          kind={result.result.type.kind === 'pending' ? 'pending' : 'table'}
        >
          <div className="flex flex-row" contentEditable={false}>
            {result.result.type.kind === 'table' ? (
              <ConnectionTable
                type="allow-changes"
                tableResult={result.result as Result.Result<'table'>}
                hiddenColumns={integration.hiddenColumns}
                formulaColumns={[]}
                onChangeFormulaName={(i, varName) =>
                  integration.formulaEditor.setNodes<TableColumnFormulaElement>(
                    { varName },
                    { at: [i] }
                  )
                }
                onChangeColumnName={integration.onChangeColumnName}
                onChangeColumnType={integration.onChangeColumnType}
                onChangeHideColumn={integration.onChangeColumnHidden}
              />
            ) : (
              <CodeResult {...result.result} />
            )}

            <OldButton
              size="extraExtraSlim"
              onClick={() => {
                integration.formulaEditor.insertNode({
                  id: nanoid(),
                  columnId: '',
                  varName: 'Formula',
                  type: ELEMENT_TABLE_COLUMN_FORMULA,
                  children: [{ text: '' }],
                } satisfies TableColumnFormulaElement);
              }}
            >
              <Add width={16} />
            </OldButton>
          </div>
        </ConditionalResult>
      </div>
    );
  }
};

export const StartedIntegration: FC = () => {
  const type = useIntegrationSelector((s) => s.type);

  if (type === 'unset') {
    return <Navigate to=".." />;
  } else {
    return <SetStartedIntegration />;
  }
};

export const DataModeCreateSidebar: FC = () => {
  const integration = useIntegration();
  const computer = useComputer();
  const controller = useNotebookWithIdState((s) => s.controller);
  const onBeforeCreate = useOnBeforeCreateIntegration();
  const [setContextItem, deleteContextItem] = useNotebookWithIdState(
    (s) => [s.setContextItem, s.deleteContextItem] as const
  );

  const query =
    integration.type === 'set'
      ? integration.runner.options.runner.query
      : undefined;
  const name = integration.type === 'set' ? integration.name : undefined;

  useEffect(() => {
    setContextItem(
      'data-mode',
      `# Data Mode
## Name
${name}

## Query
${query}`
    );

    // Delete the context item when the component unmounts
    return () => deleteContextItem('data-mode');
  }, [query, setContextItem, deleteContextItem, name]);

  const toast = useToast();

  if (integration.type === 'unset') {
    return <Navigate to=".." />;
  }

  if (controller == null) {
    return null;
  }

  return (
    <div className="flex flex-col gap-4 flex-1">
      <Input
        type="text"
        value={integration.name}
        placeholder="Dataset Name"
        onChange={(event) => integration.onSetName(event.target.value)}
        data-testid="dataset-name"
      />
      {/* this needs to go when finished */}
      {/* {integration.description} */}

      <SidebarPreviewActions
        runner={integration.runner}
        onRun={() => {
          integration.runner.import(computer);
        }}
      />

      <div className="flex flex-col flex-1">
        <Connection
          type={integration.integration}
          externalDataId={
            integration.dataset.type === 'data-source'
              ? integration.dataset.dataset.id
              : undefined
          }
          onRun={() => {
            integration.onClearLogs();
            integration.runner.import(computer);
            integration.onPushLog({
              status: 'log',
              log: 'Code successfully run',
            });
          }}
          runner={integration.runner as CSVRunner | SQLRunner}
          info={integration.logs}
          onSave={() => integration.onCreate(controller, onBeforeCreate)}
        />
      </div>

      <div>
        <Button
          className="w-full"
          variant="secondary"
          onClick={() =>
            integration.onCreate(controller, onBeforeCreate).catch((e) => {
              if (e instanceof EmptyNameException) {
                toast.warning('The dataset has an empty name.');
              }
            })
          }
          data-testId="add-integration"
        >
          Save
        </Button>
      </div>
    </div>
  );
};

const DataModeCreateHeader: FC = () => {
  const navigate = useNavigate();
  const integration = useIntegration();

  if (integration.type === 'unset') {
    return <Navigate to=".." />;
  }

  return (
    <div className="flex flex-row justify-between items-center">
      <div className="flex flex-row gap-2 items-center">
        <Button
          size="iconSm"
          variant="secondary"
          onClick={() => navigate('..')}
        >
          <ArrowLeft width={16} height={16} />
        </Button>

        <div className="font-medium text-slate-500">Datasets</div>
        <p className="font-medium text-slate-500">/</p>
        <div className="font-medium text-textMain">{integration.name}</div>
      </div>
      <DataSetActions
        integrationId={(integration.dataset as { id: string }).id}
        isInDataCreateMode={true}
      />
    </div>
  );
};

const DataModeListHeader: FC<{ numberOfIntegrations: number }> = ({
  numberOfIntegrations,
}) => {
  const integration = useIntegration();

  const computer = useComputer();
  const { notebookId } = useNotebookRoute();

  const nav = useNavigate();

  const [{ data: notebookMeta }] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });
  const workspaceId = notebookMeta?.getPadById?.workspace?.id;

  const { dataLake } = useDataLake(workspaceId || '', {
    staleTimeMs: 5 * 1000,
  });

  const DATA_SOURCES = useMemo(() => {
    const sources = [
      {
        id: 'datalake',
        label: 'Data Lake',
        icon: <Database width={16} height={16} />,
        onSelect: () => {
          integration.onStart(
            notebookId,
            computer,
            { type: 'datalake', query: '' },
            createFormulaEditor(computer)
          );
          nav('create');
        },
      },
    ];

    if (dataLake != null) {
      sources.push({
        id: 'javascript',
        label: 'JavaScript',
        icon: <Code width={16} />,
        onSelect: () => {
          integration.onStart(
            notebookId,
            computer,
            { type: 'codeconnection' },
            createFormulaEditor(computer)
          );
          nav('create');
        },
      });
    }

    return sources;
  }, [integration, notebookId, computer, dataLake, nav]);

  if (workspaceId == null) {
    return null;
  }

  return (
    <div
      className={cn(
        'flex flex-col gap-2',
        numberOfIntegrations === 0 && 'h-full'
      )}
    >
      <div className="flex flex-row justify-between items-center">
        <div className="flex gap-2 items-center">
          <h2 className="font-medium">Datasets</h2>
          <Badge variant="secondary">{numberOfIntegrations}</Badge>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button size="sm" variant="outline">
              <Plus width={16} /> Add Data
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>Source</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {DATA_SOURCES.map((item) => (
              <DropdownMenuItem
                key={item.id}
                onSelect={() => {
                  item.onSelect();
                }}
              >
                {item.icon} {item.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {numberOfIntegrations === 0 && <EmptyDataSetList />}
    </div>
  );
};

const SuspendDataMode: FCWithChildren = ({ children }) => {
  const { notebookId } = useNotebookRoute();

  const [{ data: notebookMeta }] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });
  const workspaceId = notebookMeta?.getPadById?.workspace?.id;

  const [main, sidebar] = Children.toArray(children);

  if (workspaceId == null) {
    return null;
  }

  return (
    <div className="flex flex-col gap-4 size-full bg-background p-3">
      <div className="flex flex-col gap-4 size-full bg-background p-2">
        <div className="flex-1 min-h-[40vh] overflow-x-auto" id="data-mode">
          {main}
        </div>
        {sidebar && (
          <section
            className="flex flex-col flex-1 min-h-[calc(50%_-_8px)] overflow-y-scroll"
            id="data-mode-sidebar"
          >
            {sidebar}
          </section>
        )}
      </div>
    </div>
  );
};

export const DataMode: FCWithChildren = (props) => {
  return (
    <Suspense fallback={<>Loading...</>}>
      <SuspendDataMode {...props} />
    </Suspense>
  );
};
