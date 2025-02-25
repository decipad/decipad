import { Computer, IdentifiedResult } from '@decipad/computer-interfaces';
import {
  Filter,
  IntegrationTypes,
  TableColumnFormulaElement,
} from '@decipad/editor-types';
import { getRunner } from './runners';
import { getNodeString } from '@udecode/plate-common';
import { assert, dequal, timeout } from '@decipad/utils';
import {
  pushResultNameChange,
  pushResultToComputer,
} from '@decipad/computer-utils';
import { omit } from 'lodash';
import { EditorController } from '../EditorController';
import DeciNumber from '@decipad/number';
import { getCodeLineSource } from '@decipad/editor-utils';
import {
  astNode,
  parseExpression,
  statementToIdentifiedBlock,
} from '@decipad/remote-computer';
import { nanoid } from 'nanoid';
import {
  distinctUntilChanged,
  filter,
  merge,
  Observable,
  skip,
  Subscription,
  switchMap,
  tap,
  timer,
} from 'rxjs';

const WAIT_BEFORE_CHECKING_RESULT = 3000;

const hasValidResult = (computer: Computer, resultId: string): boolean => {
  const result = computer.getBlockIdResult(resultId);

  return (
    result != null &&
    result.type === 'computer-result' &&
    result.result.type.kind !== 'pending'
  );
};

type IntegrationProcessFunc = (
  notebookId: string,
  computer: Computer,
  block: IntegrationTypes.IntegrationBlock
) => Promise<void>;

export const pushIntegrationsAndFormulas =
  (abortController?: AbortController): IntegrationProcessFunc =>
    (...props) => {
      return pushIntegration(abortController)(...props).then(() =>
        pushIntegrationFormulas(...props)
      );
    };

export const pushIntegration =
  (abortController?: AbortController): IntegrationProcessFunc =>
    async (notebookId, computer, block) => {
      const variableName = getNodeString(block.children[0]);
      const { id, typeMappings, filters } = block;

      const hydratedFilters = (filters ?? []).map((f): Filter => {
        if (f.type === 'number') {
          return { ...f, value: new DeciNumber(f.value) };
        }
        return f;
      });

      const runner = getRunner({
        id,
        computer,
        notebookId,
        integration: block,
        integrationType: undefined,
        name: variableName,
        types: typeMappings,
        filters: hydratedFilters,
      });

      await runner.import(computer, abortController).catch((err) => {
        console.error('error importing:', err);
        // TODO: error handling in the runner
        throw err;
      });
      runner.clean();
    };

const pushFormulas = async (
  computer: Computer,
  name: string,
  formulaElements: Array<TableColumnFormulaElement>,
  randomIds = false
): Promise<void> => {
  const deciLangFormulas = formulaElements
    .map(getCodeLineSource)
    .map((i) => (i.length === 0 ? '""' : i)) // To allow for an empty placeholder
    .map(parseExpression)
    .filter((e) => e.solution != null)
    .map((e) => e.solution!)
    .map((expression, i) =>
      astNode(
        'table-column-assign',
        astNode('tablepartialdef', name),
        astNode('coldef', formulaElements[i].varName!),
        expression
      )
    )
    .map((node, i) =>
      statementToIdentifiedBlock(
        randomIds ? nanoid() : formulaElements[i].id,
        node
      )
    );

  return computer.pushComputeDelta({ program: { upsert: deciLangFormulas } });
};

export const pushIntegrationFormulasWithName = async (
  [_id, computer, block]: Parameters<IntegrationProcessFunc>,
  name: string
): ReturnType<IntegrationProcessFunc> => {
  const [, ...formulas] = block.children;

  await pushFormulas(computer, name, formulas, true);
};

export const pushIntegrationFormulas: IntegrationProcessFunc = async (
  _id,
  computer,
  block
) => {
  const [name, ...formulas] = block.children;
  const varName = getNodeString(name);

  await pushFormulas(computer, varName, formulas);
};

export const removeFromComputer =
  (computer: Computer) => (block: IntegrationTypes.IntegrationBlock) => {
    const variableName = getNodeString(block.children[0]);
    pushResultToComputer(computer, block.id, variableName, undefined);
  };

export const renameResultInComputer =
  (notebookId: string, computer: Computer) =>
    async (block: IntegrationTypes.IntegrationBlock) => {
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
        await pushIntegration()(notebookId, computer, block);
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
        ),
      });
    };

export const withControllerSideEffects = (
  controller: EditorController,
  callback: (block: IntegrationTypes.IntegrationBlock) => string
): ((block: IntegrationTypes.IntegrationBlock) => string) => {
  return (block) => {
    const timeOfLastRun = callback(block);

    if (timeOfLastRun === block.timeOfLastRun) {
      return timeOfLastRun;
    }

    const entry = controller.findNodeEntryById(block.id);
    assert(entry != null, 'dont expect entry to be null.');

    const [, path] = entry;

    controller.apply({
      type: 'set_node',
      properties: { timeOfLastRun: block.timeOfLastRun },
      newProperties: { timeOfLastRun },
      path,
    });

    return timeOfLastRun;
  };
};

export const withComputerCacheIntegration = (
  notebookId: string,
  computer: Computer,
  fn: IntegrationProcessFunc
): ((block: IntegrationTypes.IntegrationBlock) => string) => {
  let hasTriedCache = false;

  const blocksToProcess = new Map<string, IntegrationTypes.IntegrationBlock>();
  const rename = renameResultInComputer(notebookId, computer);

  computer
    .waitForTriedCache()
    .then(() => timeout(WAIT_BEFORE_CHECKING_RESULT))
    .finally(() => {
      for (const block of blocksToProcess.values()) {
        if (hasValidResult(computer, block.id)) {
          rename(block);
          continue;
        }

        fn(notebookId, computer, block);
      }

      blocksToProcess.clear();
      hasTriedCache = true;
    });

  return (block: IntegrationTypes.IntegrationBlock) => {
    if (!hasTriedCache) {
      blocksToProcess.set(block.id, block);
      return block.timeOfLastRun ?? Date.now().toString();
    }

    if (
      block.timeOfLastRun ===
      IntegrationTypes.NEW_INTEGRATION_TIME_OF_LAST_RUN &&
      hasValidResult(computer, block.id)
    ) {
      // This is the first time the block has been inserted.
      // Let's check if we have a valid result. If so, we
      // shouldn't re-import.

      return Date.now().toString();
    }

    fn(notebookId, computer, block);

    return Date.now().toString();
  };
};

type SavedIntegration = {
  lastRanTime: string;
  name: string;
  stringifiedFormulas: string;
  stringifiedType: string;
};

type IntegrationManagerReturn = {
  upsertIntegration: (block: IntegrationTypes.IntegrationBlock) => void;
  removeIntegration: (block: IntegrationTypes.IntegrationBlock) => void;
};

type IntegrationManagerParameters = {
  insertIntegration: (block: IntegrationTypes.IntegrationBlock) => string;
  renameIntegration: (block: IntegrationTypes.IntegrationBlock) => void;
  updateFormulas: (block: IntegrationTypes.IntegrationBlock) => void;
  updateColumns: (block: IntegrationTypes.IntegrationBlock) => void;
  deleteIntegration: (block: IntegrationTypes.IntegrationBlock) => void;
};

export const createIntegrationManager = ({
  insertIntegration,
  renameIntegration,
  updateFormulas,
  updateColumns,
  deleteIntegration,
}: IntegrationManagerParameters): IntegrationManagerReturn => {
  const integrationIdToSavedIntegration = new Map<string, SavedIntegration>();

  return {
    upsertIntegration(block: IntegrationTypes.IntegrationBlock) {
      const savedIntegration = integrationIdToSavedIntegration.get(block.id);

      const [varName, ...formulas] = block.children;

      const blockName = getNodeString(varName);
      const stringFormulas = formulas
        .map((f) => `${f.varName!} - ${getCodeLineSource(f)}`)
        .join(',');

      const stringType = JSON.stringify(block.typeMappings);

      if (savedIntegration == null || block.timeOfLastRun == null) {
        const timeOfLastRun = insertIntegration(block);

        integrationIdToSavedIntegration.set(block.id, {
          lastRanTime: timeOfLastRun,
          name: blockName,
          stringifiedFormulas: stringFormulas,
          stringifiedType: stringType,
        });

        return;
      }

      if (savedIntegration.name !== blockName) {
        renameIntegration(block);
        integrationIdToSavedIntegration.set(block.id, {
          ...savedIntegration,
          name: blockName,
        });
      }

      if (!dequal(savedIntegration.stringifiedFormulas, stringFormulas)) {
        updateFormulas(block);
        integrationIdToSavedIntegration.set(block.id, {
          ...savedIntegration,
          stringifiedFormulas: stringFormulas,
        });
      }

      if (savedIntegration.stringifiedType !== stringType) {
        updateColumns(block);
        integrationIdToSavedIntegration.set(block.id, {
          ...savedIntegration,
          stringifiedType: stringType,
        });
      }
    },

    removeIntegration(block) {
      integrationIdToSavedIntegration.delete(block.id);

      deleteIntegration(block);
    },
  };
};

const setIntersection = <T>(a: Set<T>, b: Set<T>): Set<T> => {
  const intersection = new Set<T>();

  for (const value of a.values()) {
    if (b.has(value)) {
      intersection.add(value);
    }
  }

  return intersection;
};

const areSetsEqual = <T>(a: Set<T>, b: Set<T>): boolean =>
  a.size === b.size && setIntersection(a, b).size === a.size;

export const getUsedVariables =
  (computer: Computer, notebookId: string) =>
    (block: IntegrationTypes.IntegrationBlock) => {
      const runner = getRunner({
        id: block.id,
        computer,
        notebookId,
        integration: block,
        integrationType: undefined,
        name: getNodeString(block.children[0]),
        types: block.typeMappings,
        filters: [],
      });

      return runner.getUsedVariableIds(computer);
    };

export const getVariableChangeObservable =
  (
    getUsedVariablesCallback: (
      block: IntegrationTypes.IntegrationBlock
    ) => Array<string>,
    computer: Computer
  ) =>
    (block: IntegrationTypes.IntegrationBlock): Observable<IdentifiedResult> => {
      const usedVariables = getUsedVariablesCallback(block);

      const usedVariableObservables = usedVariables.map(
        computer.getVarResult$.observe
      );

      const pipedVariableObservables = usedVariableObservables.map((usedVar) =>
        usedVar.pipe(
          skip(1),
          filter((i) => i != null && i.type === 'computer-result'),
          distinctUntilChanged((prev, next) => {
            const prevValue = (prev as IdentifiedResult).result!;
            const nextValue = (next as IdentifiedResult).result!;

            return dequal(omit(prevValue, 'meta'), omit(nextValue, 'meta'));
          })
        )
      );

      const observable = merge(
        ...pipedVariableObservables
      ) as Observable<IdentifiedResult>;

      return observable.pipe(
        distinctUntilChanged((prev, next) => prev.epoch === next.epoch)
      );
    };

export const debounceWithLeading = <T>(time: number) => {
  return (source: Observable<T>) =>
    new Observable<T>((observer) => {
      let allowLeading = true;

      return source
        .pipe(
          switchMap((value) => {
            if (allowLeading) {
              // Emit immediately and start debounce timer
              allowLeading = false;
              observer.next(value);
              return timer(time).pipe(
                tap(() => {
                  allowLeading = true;
                }) // Reset after debounce time
              );
            }
            return timer(time).pipe(
              tap(() => {
                observer.next(value);
                allowLeading = true;
              })
            );
          })
        )
        .subscribe();
    });
};

type VariableDependencyParams<T> = {
  upsertIntegration: (block: IntegrationTypes.IntegrationBlock) => void;
  getDependencyObservable: (
    block: IntegrationTypes.IntegrationBlock
  ) => Observable<T>;
  getVariablesUsed: (block: IntegrationTypes.IntegrationBlock) => Set<string>;
};

export const withVariableDependencies = <T>({
  upsertIntegration,
  getDependencyObservable,
  getVariablesUsed,
}: VariableDependencyParams<T>) => {
  const integrationIdToSubscriptions = new Map<
    string,
    { variablesUsed: Set<string>; subscription: Subscription }
  >();

  return {
    // Used only for testing.
    _integrationToSubscriptions: integrationIdToSubscriptions,
    updateIntegration(
      updatedBlock: IntegrationTypes.IntegrationBlock
    ): boolean {
      const existingSubscription = integrationIdToSubscriptions.get(
        updatedBlock.id
      );

      const variablesUsed = getVariablesUsed(updatedBlock);

      if (variablesUsed.size === 0) {
        integrationIdToSubscriptions.delete(updatedBlock.id);
        return false;
      }

      if (
        existingSubscription != null &&
        areSetsEqual(existingSubscription.variablesUsed, variablesUsed)
      ) {
        return false;
      }

      const varChangeSubscription = getDependencyObservable(
        updatedBlock
      ).subscribe(() => {
        upsertIntegration(updatedBlock);
      });

      integrationIdToSubscriptions.set(updatedBlock.id, {
        variablesUsed: new Set(variablesUsed),
        subscription: varChangeSubscription,
      });

      return true;
    },
  };
};
