import { Computer } from '@decipad/language';
import { Meta, Story } from '@storybook/react';
import { ComponentProps } from 'react';
import { ExpressionEditor } from './ExpressionEditor';

export default {
  title: 'Editor / Interactive / Expression Editor',
  component: ExpressionEditor,
} as Meta;

export const Normal: Story<ComponentProps<typeof ExpressionEditor>> = () => (
  <ExpressionEditor value="abc" computer={new Computer()} />
);
