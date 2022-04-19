import { Meta, Story } from '@storybook/react';
import { Result } from './Result';

const args = { children: '64' };
export default {
  title: 'Atoms / Result',
  component: Result,
  args,
} as Meta;

export const Normal: Story<typeof args> = (props) => <Result {...props} />;
