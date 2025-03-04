import { ELEMENT_INTEGRATION } from "@decipad/editor-types";
import { useNotebookWithIdState } from "@decipad/notebook-state";
import { getNodeString } from "@udecode/plate-common";
import { FC } from "react";

export const DataMode: FC = () => {
  const controller = useNotebookWithIdState(s => s.controller);

  if (controller == null) {
    return null;
  }

  const integrations = controller.children[1].children.filter(c => c.type === ELEMENT_INTEGRATION);

  return <div>Hello Data Mode
    {integrations.map(integration => (
      <div key={integration.id}>{getNodeString(integration.children[0])}</div>
    ))}

  </div>
}
