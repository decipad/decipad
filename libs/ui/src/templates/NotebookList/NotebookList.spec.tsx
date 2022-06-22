import { findParentWithStyle } from '@decipad/dom-test-utils';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { NotebookList } from './NotebookList';

const props: ComponentProps<typeof NotebookList> = {
  Heading: 'h1',
  notebooks: [],
};

it('renders a CTA to create a notebook if there are none', () => {
  render(
    <DndProvider backend={HTML5Backend}>
      <NotebookList {...props} notebooks={[]} />
    </DndProvider>
  );
  expect(screen.getByText(/create/i)).toBeVisible();
});
it('renders a list of notebooks', () => {
  render(
    <DndProvider backend={HTML5Backend}>
      <NotebookList
        {...props}
        notebooks={[
          {
            id: '0',
            name: 'First',
            exportFileName: '',
            exportHref: '',
            icon: 'Rocket',
            iconColor: 'Catskill',
          },
          {
            id: '1',
            name: 'Second',
            exportFileName: '',
            exportHref: '',
            icon: 'Rocket',
            iconColor: 'Catskill',
          },
        ]}
      />
    </DndProvider>
  );
  expect(
    screen.getAllByRole('listitem').map(({ textContent }) => textContent)
  ).toEqual([
    expect.stringContaining('First'),
    expect.stringContaining('Second'),
  ]);
});

it('renders an item with actions open on top', async () => {
  render(
    <DndProvider backend={HTML5Backend}>
      <NotebookList
        {...props}
        notebooks={[
          {
            id: '0',
            name: 'First',
            exportFileName: '',
            exportHref: '',
            icon: 'Rocket',
            iconColor: 'Catskill',
          },
          {
            id: '1',
            name: 'Second',
            exportFileName: '',
            exportHref: '',
            icon: 'Rocket',
            iconColor: 'Catskill',
          },
        ]}
      />
    </DndProvider>
  );
  const [first] = screen.getAllByTitle(/ellipsis/i);
  await userEvent.click(first);

  expect(
    Number(findParentWithStyle(screen.getByText('First'), 'zIndex')!.zIndex)
  ).toBeGreaterThan(
    Number(findParentWithStyle(screen.getByText('Second'), 'zIndex')!.zIndex)
  );
});

it('only allows one open actions menu at a time', async () => {
  render(
    <DndProvider backend={HTML5Backend}>
      <NotebookList
        {...props}
        notebooks={[
          {
            id: '0',
            name: 'First',
            exportFileName: '',
            exportHref: '',
            icon: 'Rocket',
            iconColor: 'Catskill',
          },
          {
            id: '1',
            name: 'Second',
            exportFileName: '',
            exportHref: '',
            icon: 'Rocket',
            iconColor: 'Catskill',
          },
        ]}
      />
    </DndProvider>
  );
  const [first, second] = screen.getAllByTitle(/ellipsis/i);
  await userEvent.click(second);
  await userEvent.click(first);

  expect(screen.getByText('First').closest('li')).toContainElement(
    screen.getByText(/dup/i)
  );
});

it('emits duplicate events', async () => {
  const handleDuplicate = jest.fn();
  render(
    <DndProvider backend={HTML5Backend}>
      <NotebookList
        {...props}
        notebooks={[
          {
            id: '0',
            name: 'First',
            exportFileName: '',
            exportHref: '',
            icon: 'Rocket',
            iconColor: 'Catskill',
          },
          {
            id: '1',
            name: 'Second',
            exportFileName: '',
            exportHref: '',
            icon: 'Rocket',
            iconColor: 'Catskill',
          },
        ]}
        onDuplicate={handleDuplicate}
      />
    </DndProvider>
  );

  const [, second] = screen.getAllByTitle(/ellipsis/i);

  await userEvent.click(second);
  await userEvent.click(screen.getByText(/dup/i, { selector: 'button' }));
  expect(handleDuplicate).toHaveBeenCalledWith('1');
});
it('emits delete events', async () => {
  const handleDelete = jest.fn();
  render(
    <DndProvider backend={HTML5Backend}>
      <NotebookList
        {...props}
        notebooks={[
          {
            id: '0',
            name: 'First',
            exportFileName: '',
            exportHref: '',
            icon: 'Rocket',
            iconColor: 'Catskill',
          },
          {
            id: '1',
            name: 'Second',
            exportFileName: '',
            exportHref: '',
            icon: 'Rocket',
            iconColor: 'Catskill',
          },
        ]}
        onDelete={handleDelete}
      />
    </DndProvider>
  );

  const [, second] = screen.getAllByTitle(/ellipsis/i);

  await userEvent.click(second);
  await userEvent.click(
    screen.getByText(/delete|remove/i, { selector: 'button' })
  );
  expect(handleDelete).toHaveBeenCalledWith('1');
});
