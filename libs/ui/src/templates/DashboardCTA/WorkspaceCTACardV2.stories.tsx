import { Meta, Story } from '@storybook/react';
import { WorkspaceCTACardV2 } from './WorkspaceCTACardV2';

const args = {};

export default {
  title: 'Templates / Dashboard / WorkspaceCTACardV2',
  args,
} as Meta;

export const Normal: Story<typeof args> = () => <WorkspaceCTACardV2 />;
