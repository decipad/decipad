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
    droppedSource = source;
  };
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

  const dragEventProps = () => {
    const file = new File(['this is the source code'], 'some-file.json', {
      type: 'application/json',
    });
    return {
      dataTransfer: {
        files: [file],
      },
    };
  };
  const eventProps = dragEventProps();
  fireEvent.dragStart(getByText('drop here'), eventProps);
  fireEvent.dragOver(getByText('drop here'), eventProps);
  fireEvent.drop(getByText('drop here'), eventProps);
  fireEvent.dragEnd(getByText('drop here'), eventProps);

  expect(droppedSource).toBe('this is the source');
});
