import { css } from '@emotion/react';
import { Meta, Story } from '@storybook/react';
import { TableColumnActions } from './TableColumnActions';

export default {
  title: 'Molecules / Table / Column Actions',
  component: TableColumnActions,
} as Meta;

// TableColumnActions is supposed to be placed inside a resizable column
// So it doesn't define its own width
const container = css({
  width: 123,
});

export const Menu: Story = () => (
  <div css={container}>
    <TableColumnActions />
  </div>
);
