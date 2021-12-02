import { Meta, Story } from '@storybook/react';
import { TableData, TableHeader } from '../../atoms';
import { TableHeaderRow, TableRow } from '../../molecules';
import { Table } from './Table';

const headers = (
  <thead>
    <TableHeaderRow readOnly>
      <TableHeader>Header 1</TableHeader>
      <TableHeader>Header 2</TableHeader>
    </TableHeaderRow>
  </thead>
);
const body = (
  <tbody>
    <TableRow readOnly>
      <TableData>Cell 1.1</TableData>
      <TableData>Cell 1.2</TableData>
    </TableRow>
    <TableRow readOnly>
      <TableData>Cell 2.1</TableData>
      <TableData>Cell 2.2</TableData>
    </TableRow>
  </tbody>
);

export default {
  title: 'Organisms / Table',
  component: Table,
} as Meta;

export const Normal: Story = () => <Table>{body}</Table>;

export const NormalWithHeaders: Story = () => (
  <Table>
    {headers}
    {body}
  </Table>
);

export const FullWidth: Story = () => <Table fullWidth>{body}</Table>;

export const FullWidthWithHeaders: Story = () => (
  <Table fullWidth>
    {headers}
    {body}
  </Table>
);

export const InnerBorders: Story = () => <Table border="inner">{body}</Table>;
