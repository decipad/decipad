import {
  vi,
  it,
  expect,
  beforeEach,
  afterEach,
  describe,
  beforeAll,
  assert,
} from 'vitest';
import {
  Appliable,
  createIntegrationStore,
  EmptyNameException,
  FormulaEditorValue,
} from './integration';
import { getComputer } from '@decipad/computer';
import {
  ELEMENT_INTEGRATION,
  ELEMENT_STRUCTURED_VARNAME,
  ELEMENT_TABLE_COLUMN_FORMULA,
  IntegrationTypes,
  TableColumnFormulaElement,
} from '@decipad/editor-types';
import {
  createPlateEditor,
  PlateEditor,
  TOperation,
} from '@udecode/plate-common';
import { identity } from 'lodash';
import { Dataset } from '@decipad/interfaces';
import {
  Kind,
  SET_COMPUTE_BACKEND_FOR_TESTS,
  TestComputeBackendSingleton,
} from '@decipad/compute-backend-js';
import { noop } from '@decipad/utils';

let store = createIntegrationStore();
let computer = getComputer();

const defaultDataset: Dataset = {
  type: 'attachment',
  dataset: {
    id: 'id',
    url: 'https://someurl.com',
    fileName: 'fileName',
    fileSize: 1,
    fileType: 'csv',
  },
};

const createFormulaEditor = (): PlateEditor<FormulaEditorValue> => {
  return createPlateEditor<
    FormulaEditorValue,
    PlateEditor<FormulaEditorValue>
  >();
};

const getDefaultBlock = (
  integrationType: IntegrationTypes.IntegrationBlock['integrationType']
): IntegrationTypes.IntegrationBlock => ({
  type: ELEMENT_INTEGRATION,
  description: '',
  id: 'id',
  children: [
    {
      type: ELEMENT_STRUCTURED_VARNAME,
      id: 'id-2',
      children: [{ text: 'name' }],
    },
  ],
  typeMappings: {},
  timeOfLastRun: undefined,
  integrationType,
  isFirstRowHeader: true,
});

beforeAll(() => {
  SET_COMPUTE_BACKEND_FOR_TESTS(new TestComputeBackendSingleton());
});

beforeEach(() => {
  store = createIntegrationStore();
  computer = getComputer();

  global.fetch = vi.fn(() =>
    Promise.resolve({
      json: () => Promise.resolve(),
      arrayBuffer: () => Promise.resolve(),
      ok: true,
      status: 200,
    })
  ) as any;
});

afterEach(() => {
  vi.clearAllMocks();
});

const createTestAppliable = (
  block?: IntegrationTypes.IntegrationBlock
): Appliable & {
  operations: Array<TOperation>;
} => {
  const operations: Array<TOperation> = [];

  return {
    operations,
    apply(op) {
      operations.push(op);
    },
    getEntryFromId() {
      return [block!, [0]];
    },
  };
};

describe('Starting/Editing the integration', () => {
  it('can start a new CSV integration from dataset', async () => {
    const tempId = await store
      .getState()
      .onStart('id', computer, defaultDataset, createFormulaEditor());

    expect(store.getState()).toMatchObject({
      _tempName: expect.any(String),
      dataset: {
        dataset: {
          fileName: 'fileName',
          fileSize: 1,
          fileType: 'csv',
          id: 'id',
          url: 'https://someurl.com',
        },
        type: 'attachment',
      },
      hiddenColumns: [],
      id: expect.any(String),
      integration: 'csv',
      name: '',
      notebookId: 'id',
      runner: {
        _id: expect.any(String),
        _nameToColumnId: {},
        _types: {},
        filters: [],
        name: expect.any(String),
        options: {
          importer: {
            isFirstHeaderRow: true,
          },
          runner: {
            csvUrl: 'https://someurl.com',
          },
        },
        padId: 'id',
        resourceName: undefined,
        type: 'csv',
      },
      type: 'set',
      typeMap: {},
    });

    expect(computer.getBlockIdResult$.get(tempId)).toMatchObject({
      id: expect.any(String),
      result: {
        type: {
          columnNames: [],
          columnTypes: [],
          delegatesIndexTo: undefined,
          indexName: expect.any(String),
          kind: 'table',
          rowCount: undefined,
        },
        value: [],
      },
      type: 'computer-result',
    });
  });

  it.each([
    [
      {
        type: 'csv',
        csvUrl: 'https://csv.com',
      },
    ],
    [
      {
        type: 'mysql',
        url: 'https://mysql.com',
        query: '',
      },
    ],
    [
      {
        type: 'gsheets',
        spreadsheetUrl:
          'https://docs.google.com/spreadsheets/d/1ZQmBXhPEFylXQQLGJPT3emscyqKbwTRN09n9Rsd6cL0/edit?gid=0#gid=0',
      },
    ],
    [
      {
        type: 'notion',
        notionUrl: 'https://notion.com',
      },
    ],
  ] satisfies Array<[IntegrationTypes.IntegrationBlock['integrationType']]>)(
    'can edit a $type integration',
    async (block) => {
      const tempId = await store
        .getState()
        .onStart('id', computer, getDefaultBlock(block), createFormulaEditor());

      expect(store.getState()).toMatchObject({
        _tempName: expect.any(String),
        dataset: {
          children: [
            {
              children: [
                {
                  text: 'name',
                },
              ],
              id: 'id-2',
              type: 'structured_varname',
            },
          ],
          id: 'id',
          integrationType: block,
          isFirstRowHeader: true,
          timeOfLastRun: undefined,
          type: 'integration-block',
          typeMappings: {},
        },
        hiddenColumns: [],
        id: expect.any(String),
        integration: block.type,
        name: 'name',
        notebookId: 'id',
        runner: {
          _id: expect.any(String),
          _nameToColumnId: {},
          _types: {},
          filters: [],
          name: expect.any(String),
          options: {
            importer: expect.anything(),
            runner: block,
          },
          padId: 'id',
          resourceName: undefined,
          type: expect.stringMatching(new RegExp(block.type, 'i')),
        },
        type: 'set',
        typeMap: {},
      });

      expect(computer.getBlockIdResult$.get(tempId)).toMatchObject({
        id: expect.any(String),
        result: {
          type: {
            columnNames: [],
            columnTypes: [],
            delegatesIndexTo: undefined,
            indexName: expect.any(String),
            kind: 'table',
            rowCount: undefined,
          },
          value: [],
        },
        type: 'computer-result',
      });
    }
  );

  it.skip('can start a code connection', async () => {
    store
      .getState()
      .onStart(
        'id',
        computer,
        { type: 'codeconnection' },
        createFormulaEditor()
      );

    expect(store.getState()).toMatchObject({
      _tempName: expect.any(String),
      dataset: {
        type: 'codeconnection',
      },
      hiddenColumns: [],
      id: expect.any(String),
      name: '',
      notebookId: 'id',
      runner: {
        _id: expect.any(String),
        _nameToColumnId: {},
        _types: {},
        filters: [],
        name: expect.any(String),
        options: {
          importer: expect.anything(),
          runner: {
            code: '',
          },
        },
        padId: 'id',
        resourceName: undefined,
        type: 'code',
      },
      type: 'set',
      typeMap: {},
    });
  });
});

describe('Creating & saving the integration (after starting/creating)', () => {
  const testComputeBackendSingleton = new TestComputeBackendSingleton();

  beforeAll(() => {
    SET_COMPUTE_BACKEND_FOR_TESTS(testComputeBackendSingleton);
  });

  it('receives error if the name is empty', async () => {
    store
      .getState()
      .onStart('id', computer, defaultDataset, createFormulaEditor());

    const editor = createTestAppliable();

    const value = await store
      .getState()
      .onCreate(editor, identity)
      .catch(identity);

    expect(value).toBeInstanceOf(EmptyNameException);
  });

  it('saves types map correctly', async () => {
    const firstColumnId = 'col-1';
    const firstColumnName = 'col-1-name';

    testComputeBackendSingleton.setReturnColumns([
      {
        id: firstColumnId,
        name: firstColumnName,
        free: noop,
        column_type: Kind.Number,
      },
    ]);

    const id = await store
      .getState()
      .onStart('id', computer, defaultDataset, createFormulaEditor());

    expect(computer.getBlockIdResult$.get(id)).toMatchObject({
      result: {
        type: {
          columnNames: ['col-1-name'],
          columnTypes: [
            {
              kind: 'number',
              unit: null,
            },
          ],
          kind: 'table',
        },
      },
      type: 'computer-result',
    });

    await store
      .getState()
      .onChangeColumnType(firstColumnName, { kind: 'string' });

    expect(computer.getBlockIdResult$.get(id)).toMatchObject({
      result: {
        type: {
          columnNames: ['col-1-name'],
          columnTypes: [
            {
              kind: 'string',
            },
          ],
          kind: 'table',
        },
      },
      type: 'computer-result',
    });

    store.getState().onSetName('name');

    const editor = createTestAppliable();
    await store.getState().onCreate(editor, identity);

    expect(editor.operations).toMatchObject([
      {
        node: {
          children: [
            {
              children: [
                {
                  text: 'name',
                },
              ],
              type: 'structured_varname',
            },
          ],
          integrationType: {
            csvUrl: 'https://someurl.com',
            type: 'csv',
          },
          isFirstRowHeader: true,
          timeOfLastRun: 'initial-value',
          type: 'integration-block',
          typeMappings: {
            'col-1-name': {
              type: {
                kind: 'string',
              },
            },
          },
        },
        type: 'insert_node',
      },
    ]);
  });

  it('edits type map correctly', async () => {
    const firstColumnId = 'col-1';
    const firstColumnName = 'col-1-name';

    testComputeBackendSingleton.setReturnColumns([
      {
        id: firstColumnId,
        name: firstColumnName,
        free: noop,
        column_type: Kind.Number,
      },
    ]);

    await store
      .getState()
      .onStart('id', computer, defaultDataset, createFormulaEditor());
    await store
      .getState()
      .onChangeColumnType(firstColumnName, { kind: 'string' });
    store.getState().onSetName('name');

    let editor = createTestAppliable();
    await store.getState().onCreate(editor, identity);

    const block = editor.operations[0]
      .node as IntegrationTypes.IntegrationBlock;

    await store
      .getState()
      .onStart('id', computer, block, createFormulaEditor());

    await store
      .getState()
      .onChangeColumnType(firstColumnName, { kind: 'number' });

    editor = createTestAppliable(block);

    await store.getState().onCreate(editor, identity);

    expect(editor.operations[0]).toMatchObject({
      newProperties: {
        integrationType: {
          csvUrl: 'https://someurl.com',
          type: 'csv',
        },
        isFirstRowHeader: true,
        timeOfLastRun: null,
        type: 'integration-block',
        typeMappings: {
          'col-1-name': {
            isHidden: false,
            type: {
              kind: 'number',
              unit: null,
            },
          },
        },
      },
      path: [0],
      properties: {
        integrationType: {
          csvUrl: 'https://someurl.com',
          type: 'csv',
        },
        isFirstRowHeader: true,
        timeOfLastRun: 'initial-value',
        type: 'integration-block',
        typeMappings: {
          'col-1-name': {
            type: {
              kind: 'string',
            },
          },
        },
      },
      type: 'set_node',
    });
  });

  it('allows user to add formulas', async () => {
    const firstColumnId = 'col-1';
    const firstColumnName = 'col-1-name';

    testComputeBackendSingleton.setReturnColumns([
      {
        id: firstColumnId,
        name: firstColumnName,
        free: noop,
        column_type: Kind.Number,
      },
    ]);

    await store
      .getState()
      .onStart('id', computer, defaultDataset, createFormulaEditor());

    const state = store.getState();
    assert(state.type === 'set');

    state.onSetName('name');

    state.formulaEditor.insertNode({
      id: 'id',
      varName: 'formula',
      columnId: '',
      type: ELEMENT_TABLE_COLUMN_FORMULA,
      children: [{ text: '' }],
    } satisfies TableColumnFormulaElement);

    const editor = createTestAppliable();
    await store.getState().onCreate(editor, identity);

    expect(editor.operations).toMatchObject([
      {
        node: {
          children: [
            {
              children: [
                {
                  text: 'name',
                },
              ],
              type: 'structured_varname',
            },
            {
              id: 'id',
              varName: 'formula',
              columnId: '',
              type: ELEMENT_TABLE_COLUMN_FORMULA,
              children: [{ text: '' }],
            },
          ],
          integrationType: {
            csvUrl: 'https://someurl.com',
            type: 'csv',
          },
          isFirstRowHeader: true,
          timeOfLastRun: 'initial-value',
          type: 'integration-block',
          typeMappings: {},
        },
        path: [1, 0],
        type: 'insert_node',
      },
    ]);
  });

  it('can edit formulas in existing integrations', async () => {
    const block: IntegrationTypes.IntegrationBlock = {
      description: '',
      children: [
        {
          children: [
            {
              text: 'name',
            },
          ],
          id: 'var-name',
          type: 'structured_varname',
        },
        {
          id: 'formula-id',
          varName: 'formula',
          columnId: '',
          type: ELEMENT_TABLE_COLUMN_FORMULA,
          children: [{ text: '' }],
        },
      ],
      integrationType: {
        csvUrl: 'https://someurl.com',
        type: 'csv',
      },
      isFirstRowHeader: true,
      timeOfLastRun: 'initial-value',
      type: 'integration-block',
      typeMappings: {},
      id: 'integration',
    };

    await store
      .getState()
      .onStart('id', computer, block, createFormulaEditor());

    const state = store.getState();
    assert(state.type === 'set');

    expect(state.formulaEditor.children[0].id).not.toEqual('formula-id');

    expect(state.formulaEditor.children).toMatchObject([
      {
        children: [
          {
            text: '',
          },
        ],
        columnId: '',
        type: 'table-column-formula',
        varName: 'formula',
      },
    ]);

    state.formulaEditor.insertText('formula', { at: [0, 0] });

    const editor = createTestAppliable(block);
    await store.getState().onCreate(editor, identity);

    expect(editor.operations).toMatchObject([
      {
        newProperties: {
          id: 'integration',
          integrationType: {
            csvUrl: 'https://someurl.com',
            type: 'csv',
          },
          isFirstRowHeader: true,
          timeOfLastRun: null,
          type: 'integration-block',
          typeMappings: {},
        },
        path: [0],
        properties: {
          id: 'integration',
          integrationType: {
            csvUrl: 'https://someurl.com',
            type: 'csv',
          },
          isFirstRowHeader: true,
          timeOfLastRun: 'initial-value',
          type: 'integration-block',
          typeMappings: {},
        },
        type: 'set_node',
      },
      {
        node: {
          children: [
            {
              text: '',
            },
          ],
          id: 'formula-id',
          columnId: '',
          type: 'table-column-formula',
          varName: 'formula',
        },
        path: [0, 1],
        type: 'remove_node',
      },
      {
        node: {
          children: [
            {
              text: 'formula',
            },
          ],
          id: 'formula-id',
          columnId: '',
          type: 'table-column-formula',
          varName: 'formula',
        },
        path: [0, 1],
        type: 'insert_node',
      },
    ]);
  });
});
