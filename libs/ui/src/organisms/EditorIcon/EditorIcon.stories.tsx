import { Meta, Story } from '@storybook/react';
import { ComponentProps } from 'react';
import { EditorIcon } from './EditorIcon';

const args: ComponentProps<typeof EditorIcon> = {
  initialColor: 'Sun',
  initialIcon: 'Spider',
};

export default {
  title: 'Organisms / Editor Icon',
  component: EditorIcon,
  args,
  decorators: [
    (St) => (
      <div style={{ margin: '5px' }}>
        <St />
      </div>
    ),
  ],
} as Meta<typeof args>;

export const Normal: Story<typeof args> = (props) => <EditorIcon {...props} />;
