import { Dataset } from "@decipad/interfaces";
import { create } from "zustand"
import { isCsv } from "./utils";
import { CSVRunner, getRunner, Runner } from "@decipad/notebook-tabs";
import { getNotebookStore } from "@decipad/notebook-state";
import { assert, assertInstanceOf } from "@decipad/utils";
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
    // TODO: fix this.
    const hackyRegex = /:([^\/]*)\//i;
    const match = window.location.pathname.match(hackyRegex);
    assert(match != null);

    const [, notebookId] = match;

    assert(notebookId != null, "TODO: this could happen outside the notebook.")

    const { computer } = getNotebookStore(notebookId).getState();
    assert(computer != null);

    const id = nanoid();
    const tempName = getExprRef(id);

    if (isCsv(dataset)) {
      const runner = getRunner({ id, name: tempName, computer, notebookId, types: {}, integrationType: 'csv', filters: [], integration: undefined });
      assertInstanceOf(runner, CSVRunner);

      runner.setOptions({ runner: { csvUrl: dataset.type === 'attachment' ? dataset.dataset.url : dataset.dataset.dataUrl! } });
      runner.import(computer);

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
