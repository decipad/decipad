import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';

import { WorkspaceSwitcher } from './WorkspaceSwitcher';

const props: ComponentProps<typeof WorkspaceSwitcher> = {
  Heading: 'h1',
  activeWorkspace: {
    id: '42',
    name: 'Active Workspace',
    numberOfMembers: 2,
  },
  otherWorkspaces: [],
};

it('shows the active workspace name', () => {
  render(
    <WorkspaceSwitcher
      {...props}
      activeWorkspace={{ ...props.activeWorkspace, name: 'My WS' }}
    />
  );
  expect(screen.getByText('My WS')).toBeVisible();
});

it('opens and closes a workspace menu', async () => {
  render(
    <WorkspaceSwitcher
      {...props}
      otherWorkspaces={[{ name: 'Other WS', id: '0', numberOfMembers: 1 }]}
    />
  );

  await userEvent.click(screen.getByTitle(/expand/i));
  expect(screen.getByText('Other WS')).toBeVisible();

  await userEvent.click(screen.getByTitle(/collapse/i));
  expect(screen.queryByText('Other WS')).not.toBeInTheDocument();
});
