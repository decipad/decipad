import { Meta, StoryFn } from '@storybook/react';
import { Button, Stack } from 'libs/ui/src/shared';
import { DataItem, ColumnSubdued } from './DataItem';
import { Refresh, Duplicate, Trash, Dots, LineChart } from 'libs/ui/src/icons';

const args = {
  heading: 'Title',
  description: 'Description goes here',
};

export default {
  title: 'Organisms / UI / DataItem',
  component: DataItem,
  args,
} as Meta;

export const Normal: StoryFn = () => (
  <Stack gap={16}>
    <DataItem
      actions={
        <>
          <Button size="icon">
            <Refresh width={16} height={16} />
          </Button>
          <Button size="icon">
            <Duplicate width={16} height={16} />
          </Button>
          <Button size="icon" type="ghost">
            <Dots />
          </Button>
        </>
      }
      {...args}
    >
      <ColumnSubdued type="string">ID</ColumnSubdued>
      <ColumnSubdued type="date">Date</ColumnSubdued>
      <ColumnSubdued type="number">TotalBillableHours</ColumnSubdued>
      <ColumnSubdued type="number">UtilizationPercentage</ColumnSubdued>
    </DataItem>
    <DataItem
      actions={
        <>
          <Button size="icon" type="ghost">
            <Dots />
          </Button>
        </>
      }
      {...args}
    >
      <ColumnSubdued type="string">ID</ColumnSubdued>
      <ColumnSubdued type="date">Date</ColumnSubdued>
      <ColumnSubdued type="number">TotalBillableHours</ColumnSubdued>
      <ColumnSubdued type="number">UtilizationPercentage</ColumnSubdued>
      <ColumnSubdued type="string">ID</ColumnSubdued>
      <ColumnSubdued type="date">Date</ColumnSubdued>
      <ColumnSubdued type="number">TotalBillableHours</ColumnSubdued>
      <ColumnSubdued type="number">UtilizationPercentage</ColumnSubdued>
    </DataItem>
    <DataItem
      {...args}
      heading={'Metric'}
      icon={<LineChart width={16} height={16} />}
      actions={
        <>
          <Button size="icon">
            <Trash width={16} height={16} />
          </Button>
        </>
      }
    />
  </Stack>
);
