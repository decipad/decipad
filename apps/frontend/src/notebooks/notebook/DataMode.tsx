import { DraggableBlock } from "@decipad/editor-components";
import { useActiveEditor, useComputer } from "@decipad/editor-hooks";
import { DATA_TAB_INDEX, ELEMENT_INTEGRATION, IntegrationTypes } from "@decipad/editor-types";
import { Result } from "@decipad/language-interfaces";
import { useNotebookWithIdState } from "@decipad/notebook-state";
import { CodeVariableDefinition, cssVar, EditorBlock, IntegrationBlock } from "@decipad/ui";
import { getNodeString } from "@udecode/plate-common";
import { ConnectionTable } from "libs/editor-integrations/src/integration/ConnectionTable/ConnectionTable";
import { dataTabIntegration } from "libs/routing/src/notebooks";
import { FormulasDrawer } from "libs/ui/src/modules/editor/FormulasDrawer/FormulasDrawer";
import { MainWrapper } from "libs/ui/src/pages/NotebookPage/styles";
import { FC, useSyncExternalStore } from "react";
import { Link, Outlet } from "react-router-dom";
import { useRouteParams } from "typesafe-routes/react-router";
import { useNotebookRoute } from "@decipad/routing";
import { useGetNotebookMetaQuery } from "@decipad/graphql-client";
import { IntegrationConnectionList, Integrations } from "@decipad/editor-integrations";
import { assert, noop } from "@decipad/utils";
import { filter } from "rxjs";
import { sidebarWrapperStyles } from "libs/ui/src/modules/sidebar/EditorSidebar/styles";

export const IntegrationRoute: FC = () => {
  const { integration } = useRouteParams(dataTabIntegration)

  const computer = useComputer();
  const controller = useNotebookWithIdState(s => s.controller);

  const result = computer.getBlockIdResult$.use(integration)?.result;

  if (result == null || result.type.kind !== 'table' || controller == null) {
    return <>Not quite what we expected</>
  }

  const integrationBlock = controller.findNodeById(integration);
  if (integrationBlock == null || integrationBlock.type !== ELEMENT_INTEGRATION) {
    return <>Could not find this integraiton block</>;
  }

  const [varName, ...formulas] = integrationBlock.children;

  return (
    <div css={{ width: '100%', display: 'flex', flexDirection: 'column', paddingLeft: '16px', paddingRight: '16px', gap: '8px', overflow: 'auto', backgroundColor: cssVar('backgroundMain'), borderRadius: '16px' }}>
      <div>
        <CodeVariableDefinition empty={false} contentEditable={false} onCancelGenerateName={() => { }} onGenerateName={async () => { }} type={result.type}>
          {getNodeString(varName)}
        </CodeVariableDefinition>
      </div>
      <ConnectionTable type='allow-changes' isReadOnly={false} tableResult={result as Result.Result<'table'>} onAddFormula={() => { }} hiddenColumns={[]} formulaColumns={[]} onDeleteFormula={() => { }} onChangeColumnName={() => { }} onChangeColumnType={() => { }} onToggleHideColumn={() => { }} onChangeFormulaName={() => { }} />
    </div>
  )
}

const Integration: FC<{ integration: IntegrationTypes.IntegrationBlock }> = ({ integration }) => {
  const computer = useComputer();

  const [varName, ...formulas] = integration.children;
  const result = computer.getBlockIdResult$.use(integration.id)?.result;

  return (
    <IntegrationBlock
      formulas={formulas.length > 0 && <FormulasDrawer>{formulas.map(formula => getNodeString(formula.children))}</FormulasDrawer>}
      meta={[]}
      text="Something"
      result={result}
      resultPreview={
        null
      }
      buttons={[]}
    >
      {getNodeString(varName)}
      <Link to={`${integration.id}`}>Go</Link>
    </IntegrationBlock>
  )
}

const useControllerIntegrations = (): Array<IntegrationTypes.IntegrationBlock> => {
  const controller = useNotebookWithIdState(s => s.controller);

  //
  // ok ok, hear me out.
  //
  // JSON.stringify??? Yeah probably not good. HOWEVER. mapping over controller children like this does mean we get a unique
  // array each time, and we need some way to memoise.
  //
  // This is probably a job for simple useEffect and useState combined. But this isn't _that_ bad.
  // Otherwise I'd need a more clever memo. Which you know, should be developed.
  //

  const integrations = useSyncExternalStore((listener) => {
    if (controller == null) {
      return noop;
    }

    const sub = controller.events.pipe(filter(e => e.type === 'any-change' && e.op?.type !== 'set_selection' && e.op?.path.at(0) === DATA_TAB_INDEX)).subscribe(listener);
    return () => sub.unsubscribe();
  }, () => JSON.stringify(controller?.children[DATA_TAB_INDEX].children.filter(c => c.type === ELEMENT_INTEGRATION) ?? []));

  return JSON.parse(integrations);
}

export const DataModeIntegrationList: FC = () => {
  const integrations = useControllerIntegrations();

  return <>{integrations.map(integration => <EditorBlock key={integration.id} blockKind="live" isReadOnly={false} AddNewLine={null} DragHandle={null} ContextualActions={null}><Integration integration={integration} /></EditorBlock>)}</>
}

export const DataMode: FC = () => {
  const { notebookId } = useNotebookRoute();

  const [{ data: notebookMeta }] = useGetNotebookMetaQuery({ variables: { id: notebookId } });
  const workspaceId = notebookMeta?.getPadById?.workspace?.id;

  if (workspaceId == null) {
    return null;
  }

  // TODO: Common component for the background colour.
  // Right now it's bound to the editor (PaddingEditor I believe).
  return <div css={{ width: '100%', display: 'flex', gap: '24px', overflow: 'auto' }}>
    <div css={{ width: '100%', backgroundColor: cssVar('backgroundMain'), borderRadius: '16px', overflow: 'auto' }} id="data-mode">
      <Outlet />
    </div>
    <IntegrationConnectionList workspaceId={workspaceId} />
  </div>
}
