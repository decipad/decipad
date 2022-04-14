import { Meta, Story } from '@storybook/react';
import { ComponentProps } from 'react';
import { orange300 } from '../../primitives';
import { ColorSquare } from './ColorSquare';

const args: ComponentProps<typeof ColorSquare> = {
  color: orange300.rgb,
};

export default {
  title: 'Atoms / Color Square',
  component: ColorSquare,
  args,
} as Meta<typeof args>;

export const Normal: Story<typeof args> = (props) => <ColorSquare {...props} />;
