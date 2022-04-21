import { ComponentProps } from 'react';
import { Meta, Story } from '@storybook/react';
import { InlineVariable } from './InlineVariable';
import { Moon } from '../../icons';
import { swatchNames, baseSwatches } from '../../primitives';

const args: ComponentProps<typeof InlineVariable> = {
  children: 'Interest Rate',
  color: baseSwatches.Sulu,
  Icon: Moon,
  hideVariable: false,
};

export default {
  title: 'Atoms / Editor / Text / Inline / Inline Variable',
  component: InlineVariable,
  args,
  argTypes: {
    color: {
      options: swatchNames,
      mapping: baseSwatches,
    },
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

export const Normal: Story<typeof args> = (props) => (
  <InlineVariable {...props} />
);
