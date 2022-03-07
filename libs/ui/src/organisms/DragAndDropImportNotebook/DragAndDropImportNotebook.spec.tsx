import { fireEvent, render } from '@testing-library/react';
import { FC, ReactNode } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { DragAndDropImportNotebook } from './DragAndDropImportNotebook';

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

  expect(getByText('drop here')).toBeVisible();
  const file = new File(['this is the source code'], 'some-file.json', {
    type: 'application/json',
  });
  const dragEventProps = {
    dataTransfer: {
      files: [file],
    },
  };
  fireEvent.dragEnter(getByText('drop here'), dragEventProps);
  fireEvent.dragOver(getByText('drop here'), dragEventProps);
  fireEvent.drop(getByText('drop here'), dragEventProps);

  expect(droppedSource).toBe('this is the source');
  expect(error).not.toBeDefined();
});
