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
import { createDataViewPlugin } from './plugins';
import { useDataView } from './hooks';

type TestValue = [H1Element, DataViewElement];
type TestEditor = PlateEditor<TestValue>;

const createEditor = (): TestEditor => {
  const editor = createPlateEditor<TestValue>({
    plugins: [createDataViewPlugin()],
  });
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
              cellType: {
                kind: 'string',
              },
              name: 'A',
              aggregation: 'sum',
              children: [{ text: '' }],
            },
            {
              id: 'th1',
              type: ELEMENT_DATA_VIEW_TH,
              cellType: {
                kind: 'string',
              },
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
  console.log('Results', results);
  useEffect(() => {
    onDataViewResultChange(results);
  }, [onDataViewResultChange, results]);

  return null;
};

const loadAndPushBigTable = async (computer: Computer): Promise<void> => {
  const server = await createStaticServer();

  const address = getDefined(server!.address());
  const file = '/big1.csv';
  const url =
    typeof address === 'string'
      ? new URL(file, address)
      : new URL(file, `http://${address.address}:${address.port}/`);
  const table = await tryImport(computer, url);
  expect(table).toHaveLength(1);
  computer.pushExternalDataUpdate('external-data', table[0].result);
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
              args: ['external-data'],
            },
          ],
        },
      },
    ],
  });
  await server.close();
};

interface RunTestProps {
  waitForCallbackCount?: number;
  computer?: Computer;
}

const runTest = ({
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
    const promise = runTest({ waitForCallbackCount: 2 });
    await Promise.all([
      act(() => promise),
      promise.then((r) => {
        expect(r).toMatchObject({
          availableColumns: undefined,
          selectedAggregationTypes: ['sum', 'max'],
          sortedColumns: undefined,
          tableName: undefined,
          variableNames: [],
        });
      }),
    ]);
  });

  it.only('works on a big table', async () => {
    const computer = new Computer();
    await loadAndPushBigTable(computer);
    const promise = runTest({ waitForCallbackCount: 3, computer });
    await Promise.all([
      act(() => promise),
      promise.then((r) => {
        expect(r).toMatchObject({
          availableColumns: [],
          selectedAggregationTypes: ['sum', 'max'],
          sortedColumns: [],
          tableName: undefined,
          variableNames: [],
        });
      }),
    ]);
  }, 60_000);
});
