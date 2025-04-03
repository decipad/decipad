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
  FormulaEditorValue,
  SetIntegrationState,
  useIntegration,
  useIntegrationSelector,
  useNotebookWithIdState,
} from '@decipad/notebook-state';
import {
  Button,
  CodeResult,
  CodeVariableDefinition,
  cssVar,
  EditorBlock,
  InputField,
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
  useEffect,
  useSyncExternalStore,
} from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useRouteParams } from 'typesafe-routes/react-router';
import { useNotebookRoute } from '@decipad/routing';
import { useGetNotebookMetaQuery } from '@decipad/graphql-client';
import {
  Connection,
  ConnectionTable,
  SidebarPreviewActions,
  useOnBeforeCreateIntegration,
} from '@decipad/editor-integrations';
import { assert, noop } from '@decipad/utils';
import { filter } from 'rxjs';
import { sidebarWrapperStyles } from 'libs/ui/src/modules/sidebar/EditorSidebar/styles';
import { DataSets } from 'libs/editor-integrations/src/connections/DataSets';
import { createSerializer, CSVRunner, SQLRunner } from '@decipad/notebook-tabs';
import { nanoid } from 'nanoid';
import { TableColumnFormula } from 'libs/editor-table/src/components';
import { decorateCode } from '@decipad/editor-utils';
import {
  createAutoCompleteMenuPlugin,
  createSmartRefPlugin,
} from '@decipad/editor-plugins';
import { Computer } from '@decipad/computer-interfaces';
import { DataItem, DataItemColumn } from 'libs/ui/src/ui/data-item';
import { Add, LineChart } from 'libs/ui/src/icons';
import { getIconComponentForType } from 'libs/ui/src/utils/icons';
import { GlobalFilters } from '@decipad/editor';

type FormulaEditorProps = {
  isEditing?: boolean;
  formulas: Array<TableColumnFormulaElement>;
  editor?: SetIntegrationState['formulaEditor'];
};

type FCWithChildren = FC<{ children?: ReactNode }>;

export const createFormulaEditor = (
  computer: Computer,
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
    },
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
    <div
      css={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        paddingLeft: '16px',
        paddingRight: '16px',
        gap: '8px',
        overflow: 'auto',
        backgroundColor: cssVar('backgroundMain'),
        borderRadius: '16px',
      }}
    >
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

const useControllerIntegrations =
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
            filter(
              (e) =>
                e.type === 'any-change' &&
                e.op?.type !== 'set_selection' &&
                e.op?.path.at(0) === DATA_TAB_INDEX,
            ),
          )
          .subscribe(listener);
        return () => sub.unsubscribe();
      },
      () =>
        JSON.stringify(
          controller?.children[DATA_TAB_INDEX].children.filter(
            (c) => c.type === ELEMENT_INTEGRATION,
          ) ?? [],
        ),
    );

    return JSON.parse(integrations);
  };

export const DataModeIntegrationList: FC = () => {
  const integrations = useControllerIntegrations();
  const onStart = useIntegrationSelector((s) => s.onStart);
  const { notebookId } = useNotebookRoute();
  const computer = useComputer();
  const nav = useNavigate();

  const [aiContext, controller] = useNotebookWithIdState(
    (s) => [s.aiContext, s.controller] as const,
  );

  useEffect(() => {
    if (controller == null) {
      return;
    }

    const serializer = createSerializer(computer, controller);

    serializer.getVariables().then((s) => {
      console.log(s);
      aiContext.set('data-sets', s.join('\n'));
    });
  }, [computer, controller, aiContext]);

  return (
    <>
      {integrations.map((integration) => (
        <EditorBlock
          key={integration.id}
          blockKind="live"
          isReadOnly={false}
          AddNewLine={null}
          DragHandle={null}
          ContextualActions={null}
        >
          <button
            className="w-full cursor-pointer"
            onClick={() => {
              onStart(
                notebookId,
                computer,
                integration,
                createFormulaEditor(computer),
              );
              nav('create');
            }}
          >
            <Integration integration={integration} />
            {/* <DataItem
              className="w-full"
              title={getNodeString(integration.children[0])}
              description={''}
              icon={<LineChart width={16} height={16} />}
              columns={}
              actions={
                <Button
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
                  Edit
                </Button>
              }
            /> */}
          </button>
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
    return <>loading or error</>;
  } else {
    return (
      <>
        <FormulaEditor
          editor={integration.formulaEditor}
          formulas={
            integration.dataset.type === ELEMENT_INTEGRATION
              ? integration.formulaEditor.children
              : []
          }
          isEditing
        />
        {result.result.type.kind === 'table' ? (
          <div className="flex flex-row" contentEditable={false}>
            <ConnectionTable
              type="allow-changes"
              tableResult={result.result as Result.Result<'table'>}
              hiddenColumns={integration.hiddenColumns}
              formulaColumns={[]}
              onChangeFormulaName={(i, varName) =>
                integration.formulaEditor.setNodes<TableColumnFormulaElement>(
                  { varName },
                  { at: [i] },
                )
              }
              onChangeColumnName={integration.onChangeColumnName}
              onChangeColumnType={integration.onChangeColumnType}
              onChangeHideColumn={integration.onChangeColumnHidden}
            />

            <Button
              size="extraExtraSlim"
              onClick={() => {
                integration.formulaEditor.insertNode({
                  id: nanoid(),
                  columnId: '',
                  varName: 'bruh',
                  type: ELEMENT_TABLE_COLUMN_FORMULA,
                  children: [{ text: '' }],
                } satisfies TableColumnFormulaElement);
              }}
            >
              <Add width={16} />
            </Button>
          </div>
        ) : (
          <CodeResult {...result.result} />
        )}
      </>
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

  if (integration.type === 'unset') {
    return <Navigate to=".." />;
  }

  if (controller == null) {
    return null;
  }

  return (
    <div className="flex flex-col gap-4 size-full">
      <InputField
        type="text"
        placeholder="Dataset Name"
        value={integration.name}
        onChange={integration.onSetName}
        testId="dataset-name"
      />

      <SidebarPreviewActions
        runner={integration.runner}
        onRun={() => {
          integration.runner.import(computer);
        }}
      />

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

      <div>
        <Button
          className="w-full"
          type="secondary"
          onClick={() => integration.onCreate(controller, onBeforeCreate)}
          testId="add-integration"
        >
          Save
        </Button>
      </div>
    </div>
  );
};

export const DataModeListSidebar: FC = () => {
  const integration = useIntegration();
  console.log('🚀 ~ integration:', integration);
  const computer = useComputer();
  const { notebookId } = useNotebookRoute();

  const nav = useNavigate();

  const [{ data: notebookMeta }] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });
  const workspaceId = notebookMeta?.getPadById?.workspace?.id;

  if (workspaceId == null) {
    return null;
  }

  return (
    <DataSets
      workspaceId={workspaceId}
      onSelectDataset={(dataset) => {
        integration.onStart(
          notebookId,
          computer,
          dataset,
          createFormulaEditor(computer),
        );
        nav('create');
      }}
      onSelectJavascript={() => {
        integration.onStart(
          notebookId,
          computer,
          { type: 'codeconnection' },
          createFormulaEditor(computer),
        );
        nav('create');
      }}
      onSelectDataLake={() => {
        integration.onStart(
          notebookId,
          computer,
          { type: 'datalake' },
          createFormulaEditor(computer),
        );
        nav('create');
      }}
    />
  );
};

export const DataMode: FCWithChildren = ({ children }) => {
  const { notebookId } = useNotebookRoute();

  const [{ data: notebookMeta }] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });
  const workspaceId = notebookMeta?.getPadById?.workspace?.id;

  const [main, sidebar] = Children.toArray(children);

  if (workspaceId == null) {
    return null;
  }

  // TODO: Common component for the background colour.
  // Right now it's bound to the editor (PaddingEditor I believe).
  return (
    <div className="flex flex-col size-full overflow-y-auto">
      {/* <GlobalFilters /> */}
      <div className="flex flex-col gap-4 size-full bg-background p-4">
        <div className="flex-1 min-h-[40vh] overflow-x-auto" id="data-mode">
          {main}
        </div>
        <section className="flex flex-col size-full" id="data-mode-sidebar">
          {sidebar}
        </section>
      </div>
    </div>
  );
};
