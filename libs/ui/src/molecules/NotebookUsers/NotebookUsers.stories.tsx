import { Meta, Story } from '@storybook/react';
import { padding } from '../../storybook-utils';
import { NotebookUsers, NotebookUsersProps } from './NotebookUsers';

const args: NotebookUsersProps = {
  users: [
    {
      user: {
        id: '0',
        name: 'John Doe',
      },
      permission: 'WRITE',
    },
    {
      user: {
        id: '1',
        name: 'Jake Doe',
      },
      permission: 'READ',
    },
    {
      user: {
        id: '2',
        name: 'Jane Doe',
      },
      permission: 'ADMIN',
    },
  ],
};

export default {
  title: 'Molecules / Notebook / Users',
  component: NotebookUsers,
  decorators: [padding(6)],
  args,
} as Meta;

export const Normal: Story<NotebookUsersProps> = (props) => (
  <NotebookUsers {...props} />
);
