import { Meta, Story } from '@storybook/react';
import { Image } from './Image';

export default {
  title: 'Atoms / Editor / Image',
  component: Image,
} as Meta;

export const Normal: Story<{ url: string }> = (args) => <Image {...args} />;
Normal.args = { url: 'https://http.cat/100' };
