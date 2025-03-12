import { Dataset } from "@decipad/interfaces";
import { create } from "zustand"
import { isCsv } from "./utils";
import { getRunner, Runner } from "@decipad/notebook-tabs";
import { getNotebookStore } from "@decipad/notebook-state";
import { matchPath } from "react-router-dom";
import { assert } from "@decipad/utils";
import { nanoid } from "nanoid";
import { getExprRef } from "@decipad/computer";

type IntegrationsState = {
  type: 'unset';
} | ({
  type: 'set';
  dataset: Dataset;

  id: string;
  name: string;

  runner: Runner;

  _tempName: string;
} & ConcreteIntegrations)

type ConcreteIntegrations = {
  integration: 'csv';
};

type IntegrationCommands = {
  onStart: (dataset: Dataset) => void;
}

export const useIntegration = create<IntegrationsState & IntegrationCommands>((set) => ({
  type: 'unset' as const,

  onStart(dataset) {
    const matchedPath = matchPath("/n/:notebookId", window.location.pathname);
    const notebookId = matchedPath?.params.notebookId;

    assert(matchedPath != null && notebookId != null, "TODO: this could happen outside the notebook.")

    const { computer } = getNotebookStore(notebookId).getState();
    assert(computer != null);

    const id = nanoid();
    const tempName = getExprRef(id);

    if (isCsv(dataset)) {
      const runner = getRunner({ id, name: tempName, computer, notebookId, types: {}, integrationType: 'csv', filters: [], integration: undefined });

      set({
        type: 'set',
        integration: 'csv',
        dataset,

        id,
        name: "",

        runner,

        _tempName: tempName,
      });
    } else {
      // TODO
    }
  },
}));
