import { Meta, Story } from '@storybook/react';
import { TColorStatus } from '../../atoms/ColorStatus/ColorStatus';
import { AvailableSwatchColor, UserIconKey } from '../../utils';
import { NotebookIcon } from './NotebookIcon';

const args = {
  icon: 'Car' as UserIconKey,
  color: 'Malibu' as AvailableSwatchColor,
  status: 'No Status' as TColorStatus,
};

export default {
  title: 'Molecules /  UI / Notebook Icon',
  component: NotebookIcon,
  args,
} as Meta;

export const Normal: Story<typeof args> = () => <NotebookIcon {...args} />;
