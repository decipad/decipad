import { ComponentProps } from 'react';
import { render } from '@testing-library/react';
import { EditorTable } from './EditorTable';
import { getNumberType, getStringType } from '../../utils';

const defaultProps: ComponentProps<typeof EditorTable> = {
  variableName: 'TableName',
  columns: [
    {
      name: 'FirstName',
      width: 10,
      cellType: getStringType(),
    },
    {
      name: 'Numbers',
      width: 10,
      cellType: getNumberType(),
    },
  ],
  children: (
    <tr>
      <th>children</th>
    </tr>
  ),
};

it('renders the table title', () => {
  const { getByDisplayValue } = render(<EditorTable {...defaultProps} />);
  expect(getByDisplayValue('TableName')).toBeVisible();
});

it('renders the children', () => {
  const { getByText } = render(<EditorTable {...defaultProps} />);
  expect(getByText('children')).toBeVisible();
});

it('renders the add row button', () => {
  const { getByText } = render(<EditorTable {...defaultProps} />);
  expect(getByText(/add.+row/i)).toBeVisible();
});
