import { Meta, Story } from '@storybook/react';
import { ComponentProps } from 'react';
import { DatabaseConnection } from '.';

export default {
  title: 'Organisms / UI / Data Integrations / Database Connection',
  component: DatabaseConnection,
} as Meta;

export const Normal: Story<ComponentProps<typeof DatabaseConnection>> = (
  props
) => {
  return <DatabaseConnection {...props} />;
};
