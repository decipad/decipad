import { Meta, Story } from '@storybook/react';
import { ComponentProps } from 'react';
import { orange300, orange400 } from '../../primitives';
import { ColorPicker } from './ColorPicker';

const args: ComponentProps<typeof ColorPicker> = {
  color: orange300.rgb,
  border: orange400.rgb,
};

export default {
  title: 'Atoms / Color Picker',
  component: ColorPicker,
  args,
} as Meta<typeof args>;

export const Normal: Story<typeof args> = (props) => <ColorPicker {...props} />;
