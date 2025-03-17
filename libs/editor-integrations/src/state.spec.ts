import {
  vi,
  it,
  expect,
  beforeEach,
  afterEach,
  describe,
  beforeAll,
} from 'vitest';
import { Appliable, createIntegrationStore, EmptyNameException } from './state';
import { getComputer } from '@decipad/computer';
import {
  ELEMENT_INTEGRATION,
  ELEMENT_STRUCTURED_VARNAME,
  IntegrationTypes,
} from '@decipad/editor-types';
import { TOperation } from '@udecode/plate-common';
import { identity } from 'lodash';
import { Dataset } from '@decipad/interfaces';
import { SET_COMPUTE_BACKEND_FOR_TESTS } from '@decipad/compute-backend-js';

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

const getDefaultBlock = (
  integrationType: IntegrationTypes.IntegrationBlock['integrationType']
): IntegrationTypes.IntegrationBlock => ({
  type: ELEMENT_INTEGRATION,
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

beforeAll(SET_COMPUTE_BACKEND_FOR_TESTS);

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
      .onStart('id', computer, defaultDataset);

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
        .onStart('id', computer, getDefaultBlock(block));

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

  it('can start a code connection', async () => {
    store.getState().onStart('id', computer, { type: 'codeconnection' });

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

describe('Creating/Saving the integration', () => {
  it('receives error if the name is empty', async () => {
    store.getState().onStart('id', computer, defaultDataset);

    const editor = createTestAppliable();

    const value = await store
      .getState()
      .onCreate(editor, identity)
      .catch(identity);

    expect(value).toBeInstanceOf(EmptyNameException);
  });
});
