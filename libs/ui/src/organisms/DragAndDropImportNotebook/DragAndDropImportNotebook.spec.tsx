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

const dragEventProps = () => {
  const file = new File(['this is the source code'], 'some-file.json', {
    type: 'application/json',
  });
  return {
    dataTransfer: {
      types: ['Files'],
      files: [file],
      items:
        new (class DataTransferItemListImpl extends Array<DataTransferItem> {
          item(index: number) {
            return this[index];
          }
        })(
          new (class DataTransferItemImpl implements DataTransferItem {
            kind = 'file';
            type = file.type;
            getAsFile() {
              return file;
            }
            getAsString() {
              throw new Error('Sir this is a file');
            }
            webkitGetAsEntry() {
              throw new Error("This ain't webkit");
            }
          })()
        ),
    },
  };
};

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
  const handleError = jest.fn().mockImplementation((err: string) => {
    throw new Error(err);
  });

  const { getByText } = render(
    <WithDndProvider>
      <DragAndDropImportNotebook onImport={handleImport} onError={handleError}>
        drop here
      </DragAndDropImportNotebook>
    </WithDndProvider>
  );

  const elem = getByText('drop here');
  fireEvent.dragEnter(elem, dragEventProps());
  fireEvent.dragOver(elem, dragEventProps());
  fireEvent.drop(elem, dragEventProps());

  await waitFor(() => {
    expect(handleImport).toHaveBeenCalledWith('this is the source code');
  });
});

it.todo('does not emit an import event when dropping a text file');

// TODO error cases etc
