import { Meta, Story } from '@storybook/react';
import { Embed } from './Embed';

export default {
  title: 'Atoms / Editor / Embed',
  component: Embed,
} as Meta;

export const Normal: Story<{ url: string }> = (args) => <Embed {...args} />;
Normal.args = { url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' };
