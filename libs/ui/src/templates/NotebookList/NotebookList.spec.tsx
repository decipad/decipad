import { findParentWithStyle } from '@decipad/dom-test-utils';
import { getByTitle, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { BrowserRouter } from 'react-router-dom';
import { QueryParamProvider } from 'use-query-params';
import { ReactRouter6Adapter } from 'use-query-params/adapters/react-router-6';
import { NotebookList } from './NotebookList';

const props: ComponentProps<typeof NotebookList> = {
  notebooks: [],
  otherWorkspaces: [],
  Heading: 'h1',
};

it('renders a CTA to create a notebook if there are none', () => {
  const { getByText } = render(
    <QueryParamProvider adapter={ReactRouter6Adapter}>
      <DndProvider backend={HTML5Backend}>
        <NotebookList {...props} notebooks={[]} />
      </DndProvider>
    </QueryParamProvider>,
    { wrapper: BrowserRouter }
  );
  expect(getByText(/create/i)).toBeVisible();
});

it('does not crash if notebook has no status', () => {
  const { getByText } = render(
    <QueryParamProvider adapter={ReactRouter6Adapter}>
      <DndProvider backend={HTML5Backend}>
        <NotebookList
          {...props}
          notebooks={[
            {
              id: '0',
              name: 'First',
              icon: 'Rocket',
              iconColor: 'Catskill',
            } as any,
            {
              id: '1',
              name: 'Second',
              icon: 'Rocket',
              iconColor: 'Catskill',
              status: undefined,
            } as any,
          ]}
        />
      </DndProvider>
    </QueryParamProvider>,
    { wrapper: BrowserRouter }
  );
  expect(getByText(/first/i)).toBeVisible();
});
it('renders a list of notebooks', () => {
  const { getAllByRole } = render(
    <QueryParamProvider adapter={ReactRouter6Adapter}>
      <DndProvider backend={HTML5Backend}>
        <NotebookList
          {...props}
          notebooks={[
            {
              id: '0',
              name: 'First',
              icon: 'Rocket',
              iconColor: 'Catskill',
              status: 'draft',
            },
            {
              id: '1',
              name: 'Second',
              icon: 'Rocket',
              iconColor: 'Catskill',
              status: 'draft',
            },
          ]}
        />
      </DndProvider>
    </QueryParamProvider>,
    { wrapper: BrowserRouter }
  );
  expect(
    getAllByRole('listitem').map(({ textContent }) => textContent)
  ).toEqual([
    expect.stringContaining('First'),
    expect.stringContaining('Second'),
  ]);
});

it('renders an item with actions open on top', async () => {
  const { getByText } = render(
    <QueryParamProvider adapter={ReactRouter6Adapter}>
      <DndProvider backend={HTML5Backend}>
        <NotebookList
          {...props}
          notebooks={[
            {
              id: '0',
              name: 'First',
              icon: 'Rocket',
              iconColor: 'Catskill',
              status: 'draft',
            },
            {
              id: '1',
              name: 'Second',
              icon: 'Rocket',
              iconColor: 'Catskill',
              status: 'draft',
            },
          ]}
        />
      </DndProvider>
    </QueryParamProvider>,

    { wrapper: BrowserRouter }
  );
  await userEvent.click(
    getByTitle(getByText('First').closest('li')!, /ellipsis/i)
  );

  expect(
    Number(findParentWithStyle(getByText('First'), 'zIndex')!.zIndex)
  ).toBeGreaterThan(
    Number(findParentWithStyle(getByText('Second'), 'zIndex')!.zIndex)
  );
});

it('only allows one open actions menu at a time', async () => {
  const { getByText } = render(
    <QueryParamProvider adapter={ReactRouter6Adapter}>
      <DndProvider backend={HTML5Backend}>
        <NotebookList
          {...props}
          notebooks={[
            {
              id: '0',
              name: 'First',
              icon: 'Rocket',
              iconColor: 'Catskill',
              status: 'draft',
            },
            {
              id: '1',
              name: 'Second',
              icon: 'Rocket',
              iconColor: 'Catskill',
              status: 'draft',
            },
          ]}
        />
      </DndProvider>
    </QueryParamProvider>,

    { wrapper: BrowserRouter }
  );
  await userEvent.click(
    getByTitle(getByText('Second').closest('li')!, /ellipsis/i)
  );
  await userEvent.click(
    getByTitle(getByText('First').closest('li')!, /ellipsis/i)
  );

  expect(getByText('First').closest('li')).toContainElement(getByText(/dup/i));
});

it('emits duplicate events', async () => {
  const handleDuplicate = jest.fn();
  const { getByText } = render(
    <QueryParamProvider adapter={ReactRouter6Adapter}>
      <DndProvider backend={HTML5Backend}>
        <NotebookList
          {...props}
          notebooks={[
            {
              id: '0',
              name: 'First',
              icon: 'Rocket',
              iconColor: 'Catskill',
              status: 'review',
            },
            {
              id: '1',
              name: 'Second',
              icon: 'Rocket',
              iconColor: 'Catskill',
              status: 'done',
            },
          ]}
          onDuplicate={handleDuplicate}
        />
      </DndProvider>
    </QueryParamProvider>,

    { wrapper: BrowserRouter }
  );

  await userEvent.click(
    getByTitle(getByText('Second').closest('li')!, /ellipsis/i)
  );
  await userEvent.click(getByText(/dup/i, { selector: 'div' }));
  expect(handleDuplicate).toHaveBeenCalledWith('1');
});

it('emits delete events', async () => {
  const handleDelete = jest.fn();
  const { getByText } = render(
    <QueryParamProvider adapter={ReactRouter6Adapter}>
      <DndProvider backend={HTML5Backend}>
        <NotebookList
          {...props}
          notebooks={[
            {
              id: '0',
              name: 'First',
              icon: 'Rocket',
              iconColor: 'Catskill',
              status: 'draft',
            },
            {
              id: '1',
              name: 'Second',
              icon: 'Rocket',
              iconColor: 'Catskill',
              status: 'draft',
            },
          ]}
          onDelete={handleDelete}
        />
      </DndProvider>
    </QueryParamProvider>,
    { wrapper: BrowserRouter }
  );

  await userEvent.click(
    getByTitle(getByText('Second').closest('li')!, /ellipsis/i)
  );
  await userEvent.click(getByText(/delete|remove/i, { selector: 'button' }));
  expect(handleDelete).toHaveBeenCalledWith('1');
});
