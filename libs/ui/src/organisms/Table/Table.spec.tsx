import { render, screen } from '@testing-library/react';
import { TableData } from '../../atoms';
import { TableRow } from '../../molecules';
import { Table } from './Table';

const body = (
  <tbody>
    <TableRow readOnly>
      <td>
        <TableData>Cell 1.1</TableData>
      </td>
      <td>
        <TableData>Cell 1.2</TableData>
      </td>
    </TableRow>
    <TableRow readOnly>
      <td>
        <TableData>Cell 2.1</TableData>
      </td>
      <td>
        <TableData>Cell 2.2</TableData>
      </td>
    </TableRow>
  </tbody>
);

it('renders children', () => {
  render(<Table>{body}</Table>);

  const rows = screen.getAllByRole('row');
  const cells = screen.getAllByRole('cell');

  expect(rows).toHaveLength(2);
  expect(cells).toHaveLength(4);
  [...rows, ...cells].forEach((element) => expect(element).toBeVisible());
});
