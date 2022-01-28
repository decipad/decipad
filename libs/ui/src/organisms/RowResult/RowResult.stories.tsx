import { ComponentProps } from 'react';
import { Meta, Story } from '@storybook/react';
import { withCode } from '../../storybook-utils';
import { RowResult } from './RowResult';

const code = `
  Table = {
    Names = ["Adam", "Eve"]
    Dates = [date(2030), date(2069)]
  }
  Table

  lookup(Table, Table.Dates == date(2030))
`;

export default {
  title: 'Organisms / Editor / Result / Row',
  component: RowResult,
  decorators: [withCode(code)],
} as Meta;

export const Normal: Story<ComponentProps<typeof RowResult>> = (props) => {
  return <RowResult {...props} />;
};
