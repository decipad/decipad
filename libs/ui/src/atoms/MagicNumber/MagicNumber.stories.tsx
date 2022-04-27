import { Meta, Story } from '@storybook/react';
import { ComponentProps } from 'react';
import { MagicNumber } from './MagicNumber';

const args: ComponentProps<typeof MagicNumber> = {};

export default {
  title: 'Atoms / Editor / Text / Inline / Inline Variable',
  component: MagicNumber,
  args,
  argTypes: {
    result: {
      options: ['1%', '2%', '3%', '4%', '5%'],
      control: 'select',
    },
  },
  decorators: [
    (St) => (
      <div style={{ margin: '50px' }}>
        <St />
      </div>
    ),
  ],
} as Meta<typeof args>;

export const Normal: Story<typeof args> = (props) => <MagicNumber {...props} />;
