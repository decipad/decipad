import { fireEvent, render, waitFor } from '@testing-library/react';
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

it.todo('shows a drop effect when dragging over');

it('emits an import event when dropping a JSON file', async () => {
  const handleImport = jest.fn();

  const { getByText } = render(
    <WithDndProvider>
      <DragAndDropImportNotebook onImport={handleImport}>
        drop here
      </DragAndDropImportNotebook>
    </WithDndProvider>
  );

  const elem = getByText('drop here');
  const eventInit = {
    dataTransfer: {
      files: [new File(['42'], 'some-file.json', { type: 'application/json' })],
      types: ['Files'],
    },
  };
  fireEvent.dragEnter(elem, eventInit);
  fireEvent.dragOver(elem, eventInit);
  fireEvent.drop(elem, eventInit);

  await waitFor(() => {
    expect(handleImport).toHaveBeenCalledWith('42');
  });
});

it.todo('does not emit an import event when dropping a text file');

// TODO error cases etc
