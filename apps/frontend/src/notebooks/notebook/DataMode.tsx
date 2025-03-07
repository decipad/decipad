import { DraggableBlock } from "@decipad/editor-components";
import { useComputer } from "@decipad/editor-hooks";
import { ELEMENT_INTEGRATION, IntegrationTypes } from "@decipad/editor-types";
import { Result } from "@decipad/language-interfaces";
import { useNotebookWithIdState } from "@decipad/notebook-state";
import { CodeVariableDefinition, EditorBlock, IntegrationBlock } from "@decipad/ui";
import { getNodeString } from "@udecode/plate-common";
import { ConnectionTable } from "libs/editor-integrations/src/integration/ConnectionTable/ConnectionTable";
import { dataTabIntegration } from "libs/routing/src/notebooks";
import { FormulasDrawer } from "libs/ui/src/modules/editor/FormulasDrawer/FormulasDrawer";
import { FC } from "react";
import { Link } from "react-router-dom";
import { useRouteParams } from "typesafe-routes/react-router";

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
    <EditorBlock blockKind="live" isReadOnly={false} AddNewLine={null} DragHandle={null} ContextualActions={null}>
      <IntegrationBlock
        formulas={formulas.length > 0 && <FormulasDrawer>bruh</FormulasDrawer>}
        meta={[]}
        text="Something"
        result={result}
        resultPreview={
          <ConnectionTable type='allow-changes' isReadOnly={false} tableResult={result as Result.Result<'table'>} onAddFormula={() => { }} hiddenColumns={[]} formulaColumns={[]} onDeleteFormula={() => { }} onChangeColumnName={() => { }} onChangeColumnType={() => { }} onToggleHideColumn={() => { }} onChangeFormulaName={() => { }} />

        }
        buttons={[]}
      >
        <CodeVariableDefinition empty={false} contentEditable={false} onCancelGenerateName={() => { }} onGenerateName={async () => { }} type={result.type}>
          {getNodeString(varName)}
        </CodeVariableDefinition>
      </IntegrationBlock>
    </EditorBlock>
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

  if (controller == null) {
    return null;
  }

  const integrations = controller.children[1].children.filter(c => c.type === ELEMENT_INTEGRATION);

  return <>
    {integrations.map(integration => <EditorBlock key={integration.id} blockKind="live" isReadOnly={false} AddNewLine={null} DragHandle={null} ContextualActions={null}><Integration integration={integration} /></EditorBlock>)}
  </>
}
