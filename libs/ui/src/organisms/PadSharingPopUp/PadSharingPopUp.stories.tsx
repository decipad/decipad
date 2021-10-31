import { Meta, Story } from '@storybook/react';
import { PadSharingPopUp, PadSharingPopUpProps } from './PadSharingPopUp';

export default {
  title: 'Organisms / Pad / Sharing Pop Up',
  component: PadSharingPopUp,
  args: {
    link: 'peanut-butter-jelly-time-peanut-',
  },
} as Meta;

export const Normal: Story<PadSharingPopUpProps> = (args) => (
  <div css={{ padding: '1rem' }}>
    <PadSharingPopUp {...args} />
  </div>
);
