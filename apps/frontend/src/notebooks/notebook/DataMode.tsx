import { useComputer } from '@decipad/editor-hooks';
import {
  DATA_TAB_INDEX,
  ELEMENT_INTEGRATION,
  ELEMENT_TABLE_COLUMN_FORMULA,
  IntegrationTypes,
  TableColumnFormulaElement,
} from '@decipad/editor-types';
import { Result } from '@decipad/language-interfaces';
import { useNotebookWithIdState } from '@decipad/notebook-state';
import {
  Button,
  CodeVariableDefinition,
  cssVar,
  EditorBlock,
  InputField,
  IntegrationBlock,
} from '@decipad/ui';
import { getNodeString, Plate, PlateContent } from '@udecode/plate-common';
import { ConnectionTable } from 'libs/editor-integrations/src/integration/ConnectionTable/ConnectionTable';
import { dataTabIntegration } from 'libs/routing/src/notebooks';
import { FC, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { useRouteParams } from 'typesafe-routes/react-router';
import { useNotebookRoute } from '@decipad/routing';
import { useGetNotebookMetaQuery } from '@decipad/graphql-client';
import {
  Connection,
  SetIntegrationState,
  SidebarPreviewActions,
  useIntegration,
  useOnBeforeCreateIntegration,
} from '@decipad/editor-integrations';
import { assert, noop } from '@decipad/utils';
import { filter } from 'rxjs';
import { sidebarWrapperStyles } from 'libs/ui/src/modules/sidebar/EditorSidebar/styles';
import { DataSets } from 'libs/editor-integrations/src/connections/DataSets';
import { CSVRunner, SQLRunner } from '@decipad/notebook-tabs';
import { nanoid } from 'nanoid';

type FormulaEditorProps = {
  isEditing?: boolean;
  formulas: Array<TableColumnFormulaElement>;
  editor?: SetIntegrationState['formulaEditor'];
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

  if (result == null || result.type.kind !== 'table' || controller == null) {
    return <>Not quite what we expected</>;
  }

  const integrationBlock = controller.findNodeById(integration);
  if (
    integrationBlock == null ||
    integrationBlock.type !== ELEMENT_INTEGRATION
  ) {
    return <>Could not find this integraiton block</>;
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
      <FormulaEditor formulas={formulas} />
      <ConnectionTable
        type="allow-changes"
        isReadOnly={false}
        tableResult={result as Result.Result<'table'>}
        onAddFormula={() => {}}
        hiddenColumns={[]}
        formulaColumns={[]}
        onDeleteFormula={() => {}}
        onChangeColumnName={() => {}}
        onChangeColumnType={() => {}}
        onToggleHideColumn={() => {}}
        onChangeFormulaName={() => {}}
      />
    </div>
  );
};

const Integration: FC<{ integration: IntegrationTypes.IntegrationBlock }> = ({
  integration,
}) => {
  const computer = useComputer();

  const [varName] = integration.children;
  const result = computer.getBlockIdResult$.use(integration.id)?.result;

  return (
    <IntegrationBlock
      formulas={null}
      meta={[]}
      text="Something"
      result={result}
      resultPreview={null}
      buttons={[]}
    >
      {getNodeString(varName)}
      <Link to={`${integration.id}`}>Go</Link>
    </IntegrationBlock>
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
                e.op?.path.at(0) === DATA_TAB_INDEX
            )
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
  const onStart = useIntegration((s) => s.onStart);
  const { notebookId } = useNotebookRoute();
  const computer = useComputer();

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
          <Button onClick={() => onStart(notebookId, computer, integration)}>
            Edit
          </Button>
          <Integration integration={integration} />
        </EditorBlock>
      ))}
    </>
  );
};

const StartedIntegration: FC = () => {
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
        <Button
          onClick={() => {
            console.log('Add formula button?');
            integration.formulaEditor.insertNode({
              id: nanoid(),
              columnId: '',
              varName: 'bruh',
              type: ELEMENT_TABLE_COLUMN_FORMULA,
              children: [{ text: '' }],
            } satisfies TableColumnFormulaElement);
          }}
        >
          Add formula
        </Button>
        <ConnectionTable
          type="allow-changes"
          isReadOnly={false}
          tableResult={result.result as Result.Result<'table'>}
          onAddFormula={noop}
          hiddenColumns={integration.hiddenColumns}
          formulaColumns={[]}
          onDeleteFormula={noop}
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
      </>
    );
  }
};

const DataModeSidebar: FC<{ workspaceId: string }> = ({ workspaceId }) => {
  const integration = useIntegration();
  const computer = useComputer();
  const onBeforeCreate = useOnBeforeCreateIntegration();
  const controller = useNotebookWithIdState((s) => s.controller);
  const { notebookId } = useNotebookRoute();
  // assert(controller != null);

  if (controller == null) {
    return null;
  }

  if (integration.type === 'unset') {
    return (
      <DataSets
        workspaceId={workspaceId}
        onSelectDataset={(dataset) =>
          integration.onStart(notebookId, computer, dataset)
        }
        onSelectJavascript={() =>
          integration.onStart(notebookId, computer, { type: 'codeconnection' })
        }
        onSelectDataLake={() =>
          integration.onStart(notebookId, computer, { type: 'datalake' })
        }
      />
    );
  } else {
    return (
      <>
        <InputField
          type="text"
          placeholder="Dataset Name"
          value={integration.name}
          onChange={integration.onSetName}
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
            integration.runner.import(computer);
          }}
          runner={integration.runner as CSVRunner | SQLRunner}
          info={[]}
        />

        <div>
          <Button
            type="primary"
            onClick={() => integration.onCreate(controller, onBeforeCreate)}
          >
            Add
          </Button>
        </div>
      </>
    );
  }
};

const DataModeMain: FC = () => {
  const type = useIntegration((s) => s.type);

  if (type === 'unset') {
    return <DataModeIntegrationList />;
  } else {
    return <StartedIntegration />;
  }
};

export const DataMode: FC = () => {
  const { notebookId } = useNotebookRoute();

  const [{ data: notebookMeta }] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });
  const workspaceId = notebookMeta?.getPadById?.workspace?.id;

  if (workspaceId == null) {
    return null;
  }

  // TODO: Common component for the background colour.
  // Right now it's bound to the editor (PaddingEditor I believe).
  return (
    <div
      css={{ width: '100%', display: 'flex', gap: '24px', overflow: 'auto' }}
    >
      <div
        css={{
          width: '100%',
          backgroundColor: cssVar('backgroundMain'),
          borderRadius: '16px',
          overflow: 'auto',
        }}
        id="data-mode"
      >
        <DataModeMain />
      </div>
      <aside css={sidebarWrapperStyles}>
        <DataModeSidebar workspaceId={workspaceId} />
      </aside>
    </div>
  );
};
