import { Meta, Story } from '@storybook/react';
import { PadPath, PadPathProps } from './PadPath';

export default {
  title: 'Molecules / Pad / Path',
  component: PadPath,
  args: {
    workspaceName: "John's workspace",
    padName: 'Use of funds',
  },
} as Meta;

export const Normal: Story<PadPathProps> = (args) => (
  <div css={{ padding: '1rem' }}>
    <PadPath {...args} />
  </div>
);
