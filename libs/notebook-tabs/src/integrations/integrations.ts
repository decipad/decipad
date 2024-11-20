import { Computer } from '@decipad/computer-interfaces';
import { IntegrationTypes } from '@decipad/editor-types';
import { getRunner } from './runners';
import { getNodeString } from '@udecode/plate-common';
import { assert, timeout } from '@decipad/utils';
import { IntegrationBlock } from 'libs/editor-types/src/integrations';
import {
  pushResultNameChange,
  pushResultToComputer,
} from '@decipad/computer-utils';
import { Result } from '@decipad/language-interfaces';

const WAIT_BEFORE_CHECKING_RESULT = 3000;

const hasValidResult = (computer: Computer, resultId: string): boolean => {
  const result = computer.getBlockIdResult(resultId);

  return result != null && result.type === 'computer-result';
};

const pushIntegration = (
  notebookId: string,
  computer: Computer,
  block: IntegrationTypes.IntegrationBlock
): void => {
  const variableName = getNodeString(block.children[0]);
  const { id, typeMappings } = block;

  const runner = getRunner({
    id,
    computer,
    notebookId,
    integration: block,
    integrationType: undefined,
    name: variableName,
    types: typeMappings,
    filters: [], // TODO
  });

  runner.import(computer);
  runner.clean();
};

export const removeFromComputer =
  (computer: Computer) => (block: IntegrationTypes.IntegrationBlock) => {
    const variableName = getNodeString(block.children[0]);
    pushResultToComputer(computer, block.id, variableName, undefined);
  };

export const renameResultInComputer =
  (notebookId: string, computer: Computer) =>
  (block: IntegrationTypes.IntegrationBlock) => {
    const newVariableName = getNodeString(block.children[0]);
    const computerResult = computer.getBlockIdResult(block.id);
    assert(
      computerResult != null,
      "Result should be defined, if you're trying to rename it."
    );

    if (
      computerResult.type === 'identified-error' ||
      computerResult.result.type.kind !== 'table'
    ) {
      // Try to push the result again if we have an error.
      // Or if we have a simple result (like a single value, or column).
      pushIntegration(notebookId, computer, block);
      return;
    }

    pushResultNameChange(computer, block.id, newVariableName, {
      type: 'table',
      columnsToHide: Object.entries(block.typeMappings)
        .filter(([, type]) => type?.isHidden)
        .map(([name]) => name),
      columnNameToIds: Object.fromEntries(
        Object.entries(block.typeMappings)
          .map(([name, t]) =>
            t?.desiredName == null
              ? undefined
              : ([t.desiredName, name] as const)
          )
          .filter((i): i is [string, string] => i != null)
          .filter(([name, id]) => ({ [name]: id }))
      ),
    });
  };

export const withComputerCacheIntegration = (
  notebookId: string,
  computer: Computer
) => {
  let hasTriedCache = false;

  const blocksToProcess = new Map<string, IntegrationTypes.IntegrationBlock>();

  computer
    .waitForTriedCache()
    .then(() => timeout(WAIT_BEFORE_CHECKING_RESULT))
    .finally(() => {
      for (const block of blocksToProcess.values()) {
        if (hasValidResult(computer, block.id)) {
          console.log('skipping integration');
          continue;
        }

        console.log('push integration after cache');
        pushIntegration(notebookId, computer, block);
      }

      hasTriedCache = true;
    });

  return (block: IntegrationTypes.IntegrationBlock) => {
    if (!hasTriedCache) {
      blocksToProcess.set(block.id, block);
      return;
    }

    console.log('new integration!');
    pushIntegration(notebookId, computer, block);
  };
};

type IntegrationManagerReturn = {
  insertIntegration: (block: IntegrationTypes.IntegrationBlock) => void;
  removeIntegration: (block: IntegrationTypes.IntegrationBlock) => void;
};

export const createIntegrationManager = (
  insertIntegration: (block: IntegrationTypes.IntegrationBlock) => void,
  renameIntegration: (block: IntegrationTypes.IntegrationBlock) => void,
  deleteIntegration: (block: IntegrationTypes.IntegrationBlock) => void
): IntegrationManagerReturn => {
  const integrationIdToLastRanTime = new Map<string, string>();

  return {
    insertIntegration(block: IntegrationTypes.IntegrationBlock) {
      if (block.timeOfLastRun == null) {
        // This isn't the place to set a time. We leave that up to normalizers.
        return;
      }

      const lastRanTime = integrationIdToLastRanTime.get(block.id);
      if (lastRanTime === block.timeOfLastRun) {
        renameIntegration(block);
        return;
      }

      integrationIdToLastRanTime.set(block.id, block.timeOfLastRun);

      insertIntegration(block);
    },
    removeIntegration(block) {
      integrationIdToLastRanTime.delete(block.id);

      deleteIntegration(block);
    },
  };
};

