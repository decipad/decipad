import { render, screen } from '@testing-library/react';
import { ComponentProps } from 'react';
import { getNumberType, getStringType } from '../../utils';
import { EditorTable } from './EditorTable';

const defaultProps: ComponentProps<typeof EditorTable> = {
  columns: [
    {
      name: 'FirstName',
      cellType: getStringType(),
    },
    {
      name: 'Numbers',
      cellType: getNumberType(),
    },
  ],
  icon: 'Table',
  color: 'Catskill',
};

it('renders the children', () => {
  render(
    <EditorTable {...defaultProps}>
      <span>Caption</span>
      <tr>
        <th>children th</th>
      </tr>
      <tr>
        <td>children td</td>
      </tr>
    </EditorTable>
  );
  expect(screen.getByText('children th')).toBeVisible();
  expect(screen.getByText('children td')).toBeVisible();
});

it('renders the add row button', () => {
  render(
    <EditorTable {...defaultProps}>
      <span>Caption</span>
      <tr>
        <th>children th</th>
      </tr>
      <tr>
        <td>children td</td>
      </tr>
    </EditorTable>
  );
  expect(screen.getByText(/add.+row/i)).toBeVisible();
});
