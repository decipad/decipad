import { Meta, Story } from '@storybook/react';
import { ComponentProps } from 'react';
import { PadUsers } from './PadUsers';

const args: ComponentProps<typeof PadUsers> = {
  users: [
    {
      user: {
        id: '0',
        name: 'Doe John',
      },
      permission: 'READ',
    },
    {
      user: {
        id: '0',
        name: 'John Doe',
      },
      permission: 'ADMIN',
    },
  ],
};

export default {
  title: 'Organisms / Pad / Users',
  component: PadUsers,
  args,
} as Meta;

export const Normal: Story<typeof args> = (props) => (
  <div css={{ padding: '1rem' }}>
    <PadUsers {...props} />
  </div>
);
