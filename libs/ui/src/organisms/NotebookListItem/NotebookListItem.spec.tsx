import { render } from '@testing-library/react';
import { ComponentProps } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { NotebookListItem } from './NotebookListItem';

const props: ComponentProps<typeof NotebookListItem> = {
  id: 'my-notebook',
  name: 'My Notebook',
  icon: 'Rocket',
  status: 'draft',
  iconColor: 'Catskill',
};

it('links to the notebook with its name', () => {
  const { getByText } = render(
    <DndProvider backend={HTML5Backend}>
      <NotebookListItem {...props} name="My Notebook" id="my-notebook" />
    </DndProvider>
  );
  expect(getByText('My Notebook').closest('a')).toHaveAttribute(
    'href',
    expect.stringContaining('my-notebook')
  );
});

it('renders a placeholder for an empty name', () => {
  const { getByText } = render(
    <DndProvider backend={HTML5Backend}>
      <NotebookListItem {...props} name="" />
    </DndProvider>
  );
  expect(getByText(/my note(book|pad)/i)).toBeVisible();
});

it('renders the default icon', () => {
  const { getByTitle } = render(
    <DndProvider backend={HTML5Backend}>
      <NotebookListItem {...props} />
    </DndProvider>
  );
  expect(getByTitle(/rocket/i)).toBeInTheDocument();
});
