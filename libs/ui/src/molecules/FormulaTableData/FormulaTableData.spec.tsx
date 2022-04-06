import { render } from '@testing-library/react';
import { FormulaTableData } from './FormulaTableData';

it('renders the text', () => {
  const { getByText } = render(
    <table>
      <tbody>
        <tr>
          <FormulaTableData>Td Element</FormulaTableData>
        </tr>
      </tbody>
    </table>
  );

  expect(getByText('Td Element')).toBeVisible();
});
