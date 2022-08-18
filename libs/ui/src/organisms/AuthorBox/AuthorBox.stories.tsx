import { Meta, Story } from '@storybook/react';
import { AuthorBox, AuthorBoxProps } from './AuthorBox';

export default {
  title: 'Organisms / UI / Account / AuthorBox',
  component: AuthorBox,
  args: {},
} as Meta<AuthorBoxProps>;

export const Normal: Story<AuthorBoxProps> = (args) => <AuthorBox {...args} />;
