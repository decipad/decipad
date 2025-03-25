import { getExprRef } from '@decipad/computer';
import {
  DATA_TAB_INDEX,
  ELEMENT_INTEGRATION,
  ELEMENT_TABLE_COLUMN_FORMULA,
  IntegrationTypes,
  SimpleTableCellType,
  TableColumnFormulaElement,
} from '@decipad/editor-types';
import { Dataset, TExecution } from '@decipad/interfaces';
import {
  CSVRunner,
  CodeRunner,
  DataLakeRunner,
  EditorController,
  GSheetRunner,
  NotionRunner,
  Runner,
  SQLRunner,
  getRunner,
  pushFormulas,
} from '@decipad/notebook-tabs';
import { assert, dequal } from '@decipad/utils';
import {
  createPlateEditor,
  getNodeString,
  isElement,
  PlateEditor,
  TOperation,
} from '@udecode/plate-common';
import { debounce, omit } from 'lodash';
import { nanoid } from 'nanoid';
import { create } from 'zustand';
import { getNewIntegration } from './utils';
import { Computer } from '@decipad/computer-interfaces';
import { TableColumnFormula } from 'libs/editor-table/src/components';
import { decorateCode } from '@decipad/editor-utils';
import {
  createAutoCompleteMenuPlugin,
  createSmartRefPlugin,
} from '@decipad/editor-plugins';
import { ExternalProvider } from '@decipad/graphql-client';

type DefinedTypeObject = Exclude<IntegrationTypes.TypeObject, undefined>;

const isDatasetBlock = (
  dataset: SetIntegrationState['dataset']
): dataset is IntegrationTypes.IntegrationBlock =>
  dataset.type === ELEMENT_INTEGRATION;

const isCsv = (dataset: Dataset | IntegrationTypes.IntegrationBlock) =>
  isDatasetBlock(dataset)
    ? dataset.integrationType.type === 'csv'
    : dataset.type === 'attachment' || dataset.dataset.provider === 'csv';

type GetOptionsFn<T extends Runner> = (
  dataset: Dataset | IntegrationTypes.IntegrationBlock
) => Partial<T['options']>['runner'];

const getCsvOptions: GetOptionsFn<CSVRunner> = (dataset) => {
  if (isDatasetBlock(dataset)) {
    assert(dataset.integrationType.type === 'csv');

    return dataset.integrationType;
  } else if (dataset.type === 'attachment') {
    return { csvUrl: dataset.dataset.url };
  } else {
    return { csvUrl: dataset.dataset.dataUrl! };
  }
};

const getSqlOptions: GetOptionsFn<SQLRunner> = (dataset) => {
  if (isDatasetBlock(dataset)) {
    assert(dataset.integrationType.type === 'mysql');

    return dataset.integrationType;
  }

  assert(
    dataset.type === 'data-source',
    'unreachable. MySQL should never be an attachment'
  );

  return { url: dataset.dataset.dataUrl! };
};

const getOAuthOptions: GetOptionsFn<GSheetRunner | NotionRunner> = (
  dataset
) => {
  if (isDatasetBlock(dataset)) {
    assert(
      dataset.integrationType.type === 'gsheets' ||
        dataset.integrationType.type === 'notion'
    );

    return dataset.integrationType;
  }

  assert(
    dataset.type === 'data-source',
    'unreachable. GSheets/Notion should never be an attachment'
  );

  return {
    externalDataId: dataset.dataset.id,
  };
};

const getCodeOptions = (
  dataset:
    | Dataset
    | IntegrationTypes.IntegrationBlock
    | { type: 'codeconnection' | 'datalake' }
): ReturnType<GetOptionsFn<CodeRunner>> => {
  if (dataset.type === ELEMENT_INTEGRATION) {
    assert(dataset.integrationType.type === 'codeconnection');

    return dataset.integrationType;
  }

  return {
    code: '',
  };
};

const getDatalakeOptions = (
  dataset:
    | Dataset
    | IntegrationTypes.IntegrationBlock
    | { type: 'codeconnection' | 'datalake' }
): ReturnType<GetOptionsFn<DataLakeRunner>> => {
  if (dataset.type === ELEMENT_INTEGRATION) {
    assert(dataset.integrationType.type === 'datalake');

    return dataset.integrationType;
  }

  return {};
};

const getRunnerOptions = (
  runnerType: Runner['type'],
  dataset: SetIntegrationState['dataset']
): Partial<Runner['options']>['runner'] => {
  // TODO: fix all the `anys` in this function
  if (dataset.type === 'codeconnection' || isDatasetBlock(dataset)) {
    return getCodeOptions(dataset as any);
  } else if (dataset.type === 'datalake' || isDatasetBlock(dataset)) {
    return getDatalakeOptions(dataset as any);
  } else {
    switch (runnerType) {
      case 'csv':
        return getCsvOptions(dataset as any);
      case 'mySql':
        return getSqlOptions(dataset as any);
      case 'notion':
      case 'gSheets':
        return getOAuthOptions(dataset as any);
      case 'code':
      default:
        throw new Error('Not implemented');
    }
  }
};

const getChangeTypeObject = <T extends keyof DefinedTypeObject>(
  typeObject: DefinedTypeObject | undefined,
  key: T,
  value: DefinedTypeObject[T]
) => {
  const newTypeObject: IntegrationTypes.TypeObject = {
    [key]: value,
  };

  if (typeObject == null) {
    return newTypeObject;
  } else {
    return {
      ...typeObject,
      ...newTypeObject,
    };
  }
};

const externalProviderToIntegrationProvider = (
  externalProvider: ExternalProvider
): IntegrationTypes.IntegrationBlock['integrationType']['type'] => {
  switch (externalProvider) {
    case 'csv':
      return 'csv';
    case 'notion':
      return 'notion';
    case 'gsheets':
      return 'gsheets';
    case 'bigquery':
    case 'mssql':
    case 'mysql':
    case 'postgresql':
    case 'oracledb':
    case 'cockroachdb':
    case 'mariadb':
      return 'mysql';
    case 'json':
    case 'decipad':
    case 'redshift':
      throw new Error('not implemented');
  }
};

export type FormulaEditorValue = Array<TableColumnFormulaElement>;

const createFormulaEditor = (
  computer: Computer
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
    }
  );
};

export type SetIntegrationState = {
  type: 'set';

  notebookId: string;
  computer: Computer;

  dataset:
    | Dataset
    | IntegrationTypes.IntegrationBlock
    | { type: 'codeconnection' | 'datalake' };

  id: string;
  name: string;

  formulaEditor: PlateEditor<FormulaEditorValue>;

  runner: Runner;

  hiddenColumns: Array<string>;

  typeMap: IntegrationTypes.TypeMap;

  _tempName: string;

  logs: Array<TExecution>;
} & ConcreteIntegrations;

export type IntegrationsState =
  | {
      type: 'unset';
    }
  | SetIntegrationState;

type ConcreteIntegrations = {
  integration: IntegrationTypes.IntegrationTypes['type'];
};

export interface Appliable {
  apply: (op: TOperation) => void;
  getEntryFromId: EditorController['getEntryFromId'];
}

export class EmptyNameException extends Error {
  constructor() {
    super();
  }
}

type IntegrationCommands = {
  onStart: (
    notebookId: string,
    computer: Computer,
    dataset: SetIntegrationState['dataset']
  ) => Promise<string>;
  onCreate: (
    editor: Appliable,
    onBeforeCreateIntegration: (
      block: IntegrationTypes.IntegrationBlock
    ) => Promise<IntegrationTypes.IntegrationBlock>
  ) => Promise<void>;
  onSetName: (name: string) => void;
  onReset: () => void;

  onChangeColumnName: (columnName: string, newName: string) => Promise<string>;
  onChangeColumnType: (
    columnName: string,
    type: SimpleTableCellType | undefined
  ) => Promise<string>;
  onChangeColumnHidden: (
    columnName: string,
    isHidden: boolean
  ) => Promise<string>;

  _onTypeObjectChange: <T extends keyof DefinedTypeObject>(
    columnName: string,
    key: T,
    value: DefinedTypeObject[T]
  ) => Promise<string>;

  onPushLog: (log: TExecution) => void;
  onClearLogs: () => void;
};

// TODO: migrate this over to `useNotebookState`;
export const createIntegrationStore = () =>
  create<IntegrationsState & IntegrationCommands>((set, get) => ({
    type: 'unset' as const,

    onReset() {
      const {
        onStart,
        onCreate,
        onSetName,
        onReset,
        onChangeColumnName,
        onChangeColumnType,
        onChangeColumnHidden,
        _onTypeObjectChange,
        onPushLog,
        onClearLogs,
      } = get();

      // Zustand's `set` with a `true` replace option, deletes everything that isn't present.
      // Therefore, we must keep the actions present, otherwise they too disappear.
      // We keep this object so Typescript shouts at us if we forget to add anything.
      const toKeep: IntegrationCommands &
        Extract<IntegrationsState, { type: 'unset' }> = {
        type: 'unset',
        onStart,
        onCreate,
        onSetName,
        onReset,
        onChangeColumnName,
        onChangeColumnType,
        onChangeColumnHidden,
        _onTypeObjectChange,
        onPushLog,
        onClearLogs,
      };

      set(toKeep, true);
    },

    _onTypeObjectChange(columnName, key, value) {
      const state = get();
      assert(state.type === 'set');

      const newTypeObject = getChangeTypeObject(
        state.typeMap[columnName],
        key,
        value
      );

      const newTypeMap: IntegrationTypes.TypeMap = {
        ...state.typeMap,
        [columnName]: newTypeObject,
      };

      set({
        typeMap: newTypeMap,
      });

      const withoutHiddenColumnsMap = Object.entries(newTypeMap).reduce(
        (map, [colName, type]) => {
          // eslint-disable-next-line no-param-reassign
          map[colName] = {
            ...type,
            isHidden: false,
          };

          return map;
        },
        {} as IntegrationTypes.TypeMap
      );

      state.runner.setTypes(withoutHiddenColumnsMap);

      // TODO: the running here should be up to each specific function.
      // You probably don't need to reimport for each little thing.
      return state.runner.import(state.computer);
    },

    onChangeColumnName(columnName, newName) {
      return get()._onTypeObjectChange(columnName, 'desiredName', newName);
    },

    onChangeColumnType(columnName, columnType) {
      return get()._onTypeObjectChange(columnName, 'type', columnType);
    },

    onChangeColumnHidden(columnName, isHidden) {
      const returnPromise = get()._onTypeObjectChange(
        columnName,
        'isHidden',
        isHidden
      );

      const state = get();
      assert(state.type === 'set');

      const hiddenColumnsSet = new Set(state.hiddenColumns);
      if (isHidden) {
        hiddenColumnsSet.add(columnName);
      } else {
        hiddenColumnsSet.delete(columnName);
      }

      set({ hiddenColumns: Array.from(hiddenColumnsSet.values()) });

      return returnPromise;
    },

    onSetName(name) {
      const { type } = get();
      assert(type === 'set');

      // TODO: validation on name.
      set({ name });
    },

    onStart(notebookId, computer, dataset) {
      const id = nanoid();
      const tempName = getExprRef(id);

      let integrationType: SetIntegrationState['integration'] | undefined;

      const formulaEditor = createFormulaEditor(computer);

      if (dataset.type === 'codeconnection' || dataset.type === 'datalake') {
        integrationType = dataset.type;
      } else if (isDatasetBlock(dataset)) {
        integrationType = dataset.integrationType.type;

        const children = dataset.children.slice(
          1
        ) as Array<TableColumnFormulaElement>;

        const diffIdChildren = children.map((c) => ({
          ...c,
          id: nanoid(),
        }));

        formulaEditor.insertNodes(diffIdChildren);
      } else if (isCsv(dataset as Dataset)) {
        integrationType = 'csv';
      } else {
        assert(
          dataset.type === 'data-source',
          'Only CSV should be attachments.'
        );

        integrationType = externalProviderToIntegrationProvider(
          dataset.dataset.provider
        );
      }

      const runner = getRunner({
        id,
        name: tempName,
        computer,
        notebookId,
        types: {},
        integrationType,
        filters: [],
        integration: undefined,
      });

      set({
        type: 'set',
        integration: integrationType,
        dataset,

        notebookId,
        computer,

        id,
        name: isDatasetBlock(dataset) ? getNodeString(dataset.children[0]) : '',

        runner,
        typeMap: {},

        hiddenColumns: [],

        _tempName: tempName,
        formulaEditor,
        logs: [],
      } satisfies Extract<IntegrationsState, { type: 'set' }>);

      const { apply } = formulaEditor;

      const debouncedImport = debounce(() => {
        pushFormulas(computer, tempName, formulaEditor.children);
      }, 500);

      formulaEditor.apply = (op) => {
        apply(op);
        debouncedImport();
      };

      runner.setOptions({ runner: getRunnerOptions(runner.type, dataset) });
      return runner
        .import(computer)
        .then(() => pushFormulas(computer, tempName, formulaEditor.children))
        .then(() => id);
    },

    /**
     * @throws EmptyNameException
     */
    async onCreate(controller, onBeforeCreateIntegration) {
      const state = get();
      assert(state.type === 'set');

      if (state.name.length === 0) {
        throw new EmptyNameException();
      }

      if (isDatasetBlock(state.dataset)) {
        const entry = controller.getEntryFromId(state.dataset.id);
        assert(
          entry != null,
          'Could not find the integration. Better error here? The user could have lost their integration...'
        );

        const [node, path] = entry;
        assert(
          isElement(node) && node.type === ELEMENT_INTEGRATION,
          'same as above.'
        );

        const childlessNode = omit(node, 'children');

        controller.apply({
          type: 'set_node',
          path,
          properties: childlessNode,
          newProperties: {
            ...childlessNode,
            integrationType: state.runner.intoIntegrationType(),
            isFirstRowHeader:
              'isFirstHeaderRow' in state.runner.options.importer &&
              typeof state.runner.options.importer.isFirstHeaderRow ===
                'boolean'
                ? state.runner.options.importer.isFirstHeaderRow
                : false,
            typeMappings: state.runner.types,
            timeOfLastRun: null,
          } satisfies Omit<IntegrationTypes.IntegrationBlock, 'children'>,
        });

        if (!dequal(state.formulaEditor.children, node.children.slice(1))) {
          const operations: Array<TOperation> = [];
          for (let i = 0; i < node.children.slice(1).length; i++) {
            operations.push({
              type: 'remove_node',
              path: [...path, 1],
              node: node.children[i + 1],
            });
          }

          for (let i = 0; i < state.formulaEditor.children.length; i++) {
            operations.push({
              type: 'insert_node',
              path: [...path, 1],
              node: state.formulaEditor.children[i],
            });
          }

          operations.forEach(controller.apply.bind(controller));
        }

        // TODO Add analytics;
      } else {
        state.runner.setTypes(state.typeMap);
        const newIntegration = getNewIntegration(state.name, state.runner);
        const newBlock = await onBeforeCreateIntegration(newIntegration);

        newBlock.children.push(...state.formulaEditor.children);

        controller.apply({
          type: 'insert_node',
          path: [DATA_TAB_INDEX, 0],
          node: newBlock,
        });
      }

      get().onReset();
    },
    onPushLog(log) {
      const state = get();
      assert(state.type === 'set');

      set({ logs: [...state.logs, log] });
    },

    onClearLogs() {
      set({ logs: [] });
    },
  }));

export const useIntegration = createIntegrationStore();
