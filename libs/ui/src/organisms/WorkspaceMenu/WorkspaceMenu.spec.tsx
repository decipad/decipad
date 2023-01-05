import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

import { WorkspaceMenu } from './WorkspaceMenu';

const props: ComponentProps<typeof WorkspaceMenu> = {
  Heading: 'h1',
  activeWorkspace: {
    id: '42',
    name: 'Active Workspace',
    numberOfMembers: 1,
    sections: [],
  },
  allWorkspaces: [],
};

it('renders a heading at given level', () => {
  const { getByRole } = render(
    <DndProvider backend={HTML5Backend}>
      <WorkspaceMenu {...props} Heading="h1" />
    </DndProvider>
  );
  expect(getByRole('heading').tagName).toBe('H1');
});

it('renders a button to create a workspace', async () => {
  const handleCreateWorkspace = jest.fn();
  const { getByTitle } = render(
    <DndProvider backend={HTML5Backend}>
      <WorkspaceMenu {...props} onCreateWorkspace={handleCreateWorkspace} />
    </DndProvider>
  );

  await userEvent.click(getByTitle(/create/i));
  expect(handleCreateWorkspace).toHaveBeenCalled();
});

it('links to the active workspace', () => {
  const { getByText } = render(
    <DndProvider backend={HTML5Backend}>
      <WorkspaceMenu
        {...props}
        activeWorkspace={{
          ...props.activeWorkspace,
          id: '42',
          name: 'Some Workspace',
        }}
      />
    </DndProvider>
  );
  expect(getByText('Some Workspace').closest('a')).toHaveAttribute(
    'href',
    expect.stringContaining('42')
  );
});
it('links to the other workspaces', () => {
  const { getByText } = render(
    <DndProvider backend={HTML5Backend}>
      <WorkspaceMenu
        {...props}
        allWorkspaces={[
          {
            id: '42',
            numberOfMembers: 2,
            name: 'Some Workspace',
          },
          {
            id: '1337',
            numberOfMembers: 2,
            name: 'Other Workspace',
          },
        ]}
      />
    </DndProvider>
  );
  expect(getByText('Some Workspace').closest('a')).toHaveAttribute(
    'href',
    expect.stringContaining('42')
  );
  expect(getByText('Other Workspace').closest('a')).toHaveAttribute(
    'href',
    expect.stringContaining('1337')
  );
});

it('shows a separator if there are other workspaces', () => {
  const { getByRole, queryByRole, rerender } = render(
    <DndProvider backend={HTML5Backend}>
      <WorkspaceMenu {...props} allWorkspaces={[]} />
    </DndProvider>
  );
  expect(queryByRole('separator')).not.toBeInTheDocument();

  rerender(
    <DndProvider backend={HTML5Backend}>
      <WorkspaceMenu
        {...props}
        allWorkspaces={[
          {
            id: '0',
            numberOfMembers: 2,
            name: 'Some Workspace',
          },
        ]}
      />
    </DndProvider>
  );
  expect(getByRole('separator')).toBeVisible();
});
