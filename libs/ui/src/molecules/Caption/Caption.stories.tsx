import { Meta, Story } from '@storybook/react';
import { brand500 } from '../../primitives';
import { Caption } from './Caption';

const args = {
  children: <span>hello</span>,
};

export default {
  title: 'Molecules / Editor / Caption',
  component: Caption,
  args,
} as Meta<typeof args>;

export const Normal: Story<typeof args> = (props) => (
  <Caption iconColor={brand500} icon={'Refresh'} {...props} />
);
