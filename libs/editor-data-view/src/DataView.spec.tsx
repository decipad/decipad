import { FC, PropsWithChildren, useEffect } from 'react';
import { act, render } from '@testing-library/react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Computer } from '@decipad/computer';
import { ComputerContextProvider } from '@decipad/react-contexts';
import {
  createPlateEditor,
  ELEMENT_H1,
  Plate,
  PlateEditor,
} from '@udecode/plate';
import {
  ELEMENT_DATA_VIEW,
  ELEMENT_DATA_VIEW_CAPTION,
  ELEMENT_DATA_VIEW_NAME,
  ELEMENT_DATA_VIEW_TR,
  ELEMENT_DATA_VIEW_TH,
  DataViewElement,
  H1Element,
  useTEditorRef,
} from '@decipad/editor-types';
import { createServer, Server } from 'http';
import path from 'path';
import handler from 'serve-handler';
import getPort from 'get-port';
import { tryImport } from '@decipad/import';
import { getDefined } from '@decipad/utils';
import { N } from '@decipad/number';
import { createDataViewPlugin } from './plugins';
import { useDataView } from './hooks';

type TestValue = [H1Element, DataViewElement];
type TestEditor = PlateEditor<TestValue>;

const createEditor = (): TestEditor => {
  const editor = createPlateEditor<TestValue>({
    plugins: [createDataViewPlugin()],
  });
  const { apply } = editor;
  editor.apply = (op) => {
    apply(op);
    console.log('APPLY', op);
  };
  editor.children = [
    {
      type: ELEMENT_H1,
      id: 'title',
      children: [{ text: 'Title' }],
    },
    {
      type: ELEMENT_DATA_VIEW,
      id: 'data-view',
      varName: 'data-source',
      children: [
        {
          id: 'caption',
          type: ELEMENT_DATA_VIEW_CAPTION,
          children: [
            {
              id: 'name',
              type: ELEMENT_DATA_VIEW_NAME,
              children: [{ text: 'Data view name' }],
            },
          ],
        },
        {
          type: ELEMENT_DATA_VIEW_TR,
          id: 'data-view-tr',
          children: [
            {
              id: 'th1',
              type: ELEMENT_DATA_VIEW_TH,
              cellType: { kind: 'number', unit: null },
              name: 'A',
              aggregation: 'sum',
              children: [{ text: '' }],
            },
            {
              id: 'th1',
              type: ELEMENT_DATA_VIEW_TH,
              cellType: { kind: 'number', unit: null },
              name: 'B',
              aggregation: 'max',
              children: [{ text: '' }],
            },
          ],
        },
      ],
    },
  ];
  return editor;
};

const WithProviders: FC<
  PropsWithChildren<{ computer: Computer; editor: TestEditor }>
> = ({ computer, editor, children }) => {
  return (
    <DndProvider backend={HTML5Backend}>
      <ComputerContextProvider computer={computer}>
        <Plate editor={editor as PlateEditor}>{children}</Plate>
      </ComputerContextProvider>
    </DndProvider>
  );
};

interface WithDataViewHookProps {
  element: DataViewElement;
  onDataViewResultChange: (result: ReturnType<typeof useDataView>) => void;
}

const WithDataViewHook: FC<WithDataViewHookProps> = ({
  element,
  onDataViewResultChange,
}) => {
  const editor = useTEditorRef();
  const results = useDataView({ editor, element });
  useEffect(() => {
    onDataViewResultChange(results);
  }, [onDataViewResultChange, results]);

  return null;
};

const loadAndPushTable = async (
  computer: Computer,
  fileName: string
): Promise<void> => {
  const server = await createStaticServer();

  const address = getDefined(server!.address());
  const url =
    typeof address === 'string'
      ? new URL(fileName, address)
      : new URL(fileName, `http://${address.address}:${address.port}/`);
  const table = await tryImport(computer, url);
  expect(table).toHaveLength(1);
  console.log('pushing compute request');
  await act(() => {
    computer.pushExternalDataUpdate('data-source', table[0].result);

    computer.pushCompute({
      program: [
        {
          type: 'identified-block',
          id: 'data-source',
          block: {
            type: 'block',
            id: 'data-source',
            args: [
              {
                type: 'externalref',
                args: ['data-source'],
              },
            ],
          },
        },
      ],
    });
  });

  await server.close();
};

interface RunTestProps {
  waitForCallbackCount?: number;
  computer?: Computer;
}

const runTest = async ({
  waitForCallbackCount = 1,
  computer = new Computer(),
}: RunTestProps) => {
  return new Promise<ReturnType<typeof useDataView>>((resolve, reject) => {
    try {
      let count = waitForCallbackCount;
      const editor = createEditor();
      const dataViewElement = editor.children[1];

      const onChange = (r: ReturnType<typeof useDataView>) => {
        count -= 1;
        expect(count).toBeGreaterThanOrEqual(0);
        if (count === 0) {
          resolve(r);
        }
      };

      render(
        <WithProviders computer={computer} editor={editor}>
          <WithDataViewHook
            element={dataViewElement}
            onDataViewResultChange={onChange}
          />
        </WithProviders>
      );
    } catch (err) {
      reject(err);
    }
  });
};

const createStaticServer = async () => {
  const publicPath = path.resolve(__dirname, '__fixtures__');
  const server = createServer((req, res) => {
    handler(req, res, {
      public: publicPath,
    });
  });
  const port = await getPort();
  return new Promise<Server>((resolve, reject) => {
    server.once('error', reject);
    server.once('listening', () => resolve(server));
    server.listen({ port, host: '127.0.0.1' });
  });
};

describe('useDataView hook performance', () => {
  it('works on an empty computer', async () => {
    expect(await runTest({ waitForCallbackCount: 2 })).toMatchObject({
      availableColumns: undefined,
      selectedAggregationTypes: ['sum', 'max'],
      sortedColumns: undefined,
      tableName: undefined,
      variableNames: [],
    });
  });

  it('works on a small table', async () => {
    const computer = new Computer();
    const [, testResult] = await Promise.all([
      loadAndPushTable(computer, '/small1.csv'),
      runTest({ waitForCallbackCount: 4, computer }),
    ]);
    expect(testResult).toMatchObject({
      availableColumns: [
        {
          name: 'A',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'B',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'C',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'D',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'E',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          blockId: undefined,
          name: 'F',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'G',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'H',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'I',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'J',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'K',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'L',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'M',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'N',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'O',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'P',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'Q',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'R',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'S',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'T',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'U',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'V',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'W',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'X',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'Y',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'Z',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'AA',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'AB',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'AC',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'AD',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'AE',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'AF',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'AG',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'AH',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'AI',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'AJ',
          type: {
            kind: 'number',
            unit: null,
          },
        },
        {
          name: 'AK',
          type: {
            kind: 'number',
            unit: null,
          },
        },
      ],

      selectedAggregationTypes: ['sum', 'max'],
      sortedColumns: [
        {
          name: 'A',
          type: {
            kind: 'number',
            unit: null,
          },
          value: [
            N(1370044800),
            N(1370045100),
            N(1370045400),
            N(1370045700),
            N(1370046000),
            N(1370046300),
            N(1370046600),
            N(1370046900),
            N(1370047200),
            N(1370047500),
            N(1370047800),
            N(1370048100),
            N(1370048400),
            N(1370048700),
            N(1370049000),
            N(1370049300),
          ],
        },
        {
          blockId: undefined,
          name: 'B',
          type: {
            kind: 'number',
            unit: null,
          },
          value: [
            N(4819440062, 1000),
            N(486904481, 100),
            N(4824754919, 1000),
            N(4849769046, 1000),
            N(4838199888, 1000),
            N(4874408563, 1000),
            N(4881519006, 1000),
            N(4882975358, 1000),
            N(492082482, 100),
            N(4901630492, 1000),
            N(4873154819, 1000),
            N(4893390571, 1000),
            N(4879048085, 1000),
            N(488996069, 100),
            N(122806246, 25),
            N(4900453621, 1000),
          ],
        },
      ],

      tableName: undefined,
      variableNames: [],
    });
  });

  it('works on a big table', async () => {
    const computer = new Computer();
    const [, testResult] = await Promise.all([
      loadAndPushTable(computer, '/big1.csv'),
      runTest({ waitForCallbackCount: 4, computer }),
    ]);
    expect(testResult).toMatchObject({
      availableColumns: [],
      selectedAggregationTypes: ['sum', 'max'],
      sortedColumns: [],
      tableName: undefined,
      variableNames: [],
    });
  }, 120_000);
});
