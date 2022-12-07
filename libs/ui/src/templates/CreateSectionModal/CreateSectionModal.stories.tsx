import { noop } from '@decipad/utils';
import { Meta, Story } from '@storybook/react';
import { CreateSectionModal } from './CreateSectionModal';

export default {
  title: 'Templates / Dashboard / Sidebar / Create Section Modal',
  component: CreateSectionModal,
} as Meta;

export const Normal: Story = () => <CreateSectionModal onClose={noop} />;
