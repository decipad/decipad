import { fireEvent, render } from '@testing-library/react';
import { FC, ReactNode } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { DragAndDropImportNotebook } from './DragAndDropImportNotebook';

const originalCaretPositionFromPoint: typeof document.caretPositionFromPoint =
  document.caretPositionFromPoint;
afterEach(() => {
  document.caretPositionFromPoint = originalCaretPositionFromPoint;
});

const WithDndProvider = ({
  children,
}: {
  children: ReactNode;
}): ReturnType<FC> => (
  <DndProvider backend={HTML5Backend}>{children}</DndProvider>
);

it('renders the children', async () => {
  const { getByText } = render(
    <WithDndProvider>
      <DragAndDropImportNotebook>child here</DragAndDropImportNotebook>
    </WithDndProvider>
  );
  expect(getByText('child here')).toBeVisible();
});

it('can handle drops', async () => {
  let droppedSource: string | undefined;
  const onImport = (source: string) => {
    throw new Error(source);
    // droppedSource = source;
  };
  let error: string | undefined;
  const onError = (err: string) => {
    throw new Error(err);
  };

  const { getByText } = render(
    <WithDndProvider>
      <DragAndDropImportNotebook onImport={onImport} onError={onError}>
        drop here
      </DragAndDropImportNotebook>
    </WithDndProvider>
  );
  document.caretPositionFromPoint = (x: number, y: number) => {
    if (x !== 100 || y !== 100)
      throw new Error('Do not know position for this point');
    return {
      offsetNode: getByText('drop here'),
      offset: 0,
      getClientRect: () => null,
    };
  };

  expect(getByText('drop here')).toBeVisible();
  const file = new File(['this is the source code'], 'some-file.json', {
    type: 'application/json',
  });
  const dragEventProps = {
    clientX: 100,
    clientY: 100,
    dataTransfer: {
      files: [file],
    },
  };
  fireEvent.dragEnter(getByText('drop here'), dragEventProps);
  fireEvent.dragOver(getByText('drop here'), dragEventProps);

  expect(droppedSource).toBe('this is the source');
  expect(error).not.toBeDefined();
});
