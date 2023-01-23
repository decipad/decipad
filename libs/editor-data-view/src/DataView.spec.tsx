import { FC, PropsWithChildren, useEffect } from 'react';
import { render } from '@testing-library/react';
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
  MyEditor,
  ELEMENT_DATA_VIEW_CAPTION,
  ELEMENT_DATA_VIEW_NAME,
  ELEMENT_DATA_VIEW_TR,
  ELEMENT_DATA_VIEW_TH,
  DataViewElement,
  useTEditorRef,
} from '@decipad/editor-types';
import { createDataViewPlugin } from './plugins';
import { useDataView } from './hooks';

const createEditor = (): MyEditor => {
  const editor = createPlateEditor({ plugins: [createDataViewPlugin()] });
  editor.children = [
    {
      type: ELEMENT_H1,
      id: 'title',
      children: [{ text: 'Title' }],
    },
    {
      type: ELEMENT_DATA_VIEW,
      id: 'data-view',
      varName: 'varName',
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
              name: 'col1',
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
  PropsWithChildren<{ computer: Computer; editor: MyEditor }>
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

interface RunTestProps {
  callbackCount?: number;
  computer?: Computer;
}

const runTest = ({
  callbackCount = 1,
  computer = new Computer(),
}: RunTestProps) => {
  return new Promise<ReturnType<typeof useDataView>>((resolve, reject) => {
    try {
      let count = callbackCount;
      const editor = createEditor();
      const dataViewElement = editor.children[1] as DataViewElement;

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

describe('useDataView hook performance', () => {
  it('works on an empty computer', async () => {
    expect(await runTest({ callbackCount: 2 })).toMatchObject({
      availableColumns: undefined,
      selectedAggregationTypes: [undefined],
      sortedColumns: undefined,
      tableName: undefined,
      variableNames: [],
    });
  });

  it('works on a small table', async () => {
    expect(await runTest({ callbackCount: 2 })).toMatchObject({
      availableColumns: undefined,
      selectedAggregationTypes: [undefined],
      sortedColumns: undefined,
      tableName: undefined,
      variableNames: [],
    });
  });
});
