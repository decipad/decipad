import { Meta, StoryFn } from '@storybook/react';
import { getNumberType } from '../../utils';
import { TableIndexColumnMenu } from './TableIndexColumnMenu';

export default {
  title: 'Organisms / Editor / Table / Column Menu',
  component: TableIndexColumnMenu,
} as Meta;

export const Normal: StoryFn = () => (
  <TableIndexColumnMenu
    open
    trigger={<button>anchor</button>}
    type={getNumberType()}
  />
);
