import { DraggableBlock } from "@decipad/editor-components";
import { useActiveEditor, useComputer } from "@decipad/editor-hooks";
import { ELEMENT_INTEGRATION, IntegrationTypes } from "@decipad/editor-types";
import { Result } from "@decipad/language-interfaces";
import { useNotebookWithIdState } from "@decipad/notebook-state";
import { CodeVariableDefinition, cssVar, EditorBlock, IntegrationBlock } from "@decipad/ui";
import { getNodeString } from "@udecode/plate-common";
import { ConnectionTable } from "libs/editor-integrations/src/integration/ConnectionTable/ConnectionTable";
import { dataTabIntegration } from "libs/routing/src/notebooks";
import { FormulasDrawer } from "libs/ui/src/modules/editor/FormulasDrawer/FormulasDrawer";
import { MainWrapper } from "libs/ui/src/pages/NotebookPage/styles";
import { FC } from "react";
import { Link } from "react-router-dom";
import { useRouteParams } from "typesafe-routes/react-router";
import IntegrationsSidebar from "./sidebar/IntegrationsSidebar";
import { useNotebookRoute } from "@decipad/routing";
import { useGetNotebookMetaQuery } from "@decipad/graphql-client";
import { Integrations } from "@decipad/editor-integrations";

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

export const DataMode: FC = () => {
  const controller = useNotebookWithIdState(s => s.controller);

  const { notebookId } = useNotebookRoute();

  console.log("hello?");

  const [{ data: notebookMeta }] = useGetNotebookMetaQuery({ variables: { id: notebookId } });

  const workspaceId = notebookMeta?.getPadById?.workspace?.id;

  if (controller == null || workspaceId == null) {
    return null;
  }

  const integrations = controller.children[1].children.filter(c => c.type === ELEMENT_INTEGRATION);

  // TODO: Common component for the background colour.
  // Right now it's bound to the editor (PaddingEditor I believe).
  return <div css={{ width: '100%', display: 'flex', gap: '32px', overflow: 'auto' }}>
    <div css={{ width: '100%', backgroundColor: cssVar('backgroundMain'), borderRadius: '16px', overflow: 'auto' }} id="data-mode">
      {integrations.map(integration => <EditorBlock key={integration.id} blockKind="live" isReadOnly={false} AddNewLine={null} DragHandle={null} ContextualActions={null}><Integration integration={integration} /></EditorBlock>)}
    </div>
    <aside>
      <Integrations type="create" workspaceId={workspaceId} portalId="data-mode" />
    </aside>
  </div>
}
