import { render } from '@testing-library/react';
import domToPlaywright from 'dom-to-playwright';

import { TableData } from './TableData';

afterEach(async () => {
  await jestPlaywright.resetPage();
});

it('renders the row number on the first cell', async () => {
  const { getByText } = render(
    <table>
      <tbody>
        <tr>
          <td>
            <TableData isFirstOfType>Td Element</TableData>
          </td>
          <td>
            <TableData>Td Element2</TableData>
          </td>
        </tr>
      </tbody>
    </table>
  );
  const { select } = await domToPlaywright(page, document);

  const tableDataElement = getByText('Td Element').closest('div')!;

  const { content } = await page.$eval(select(tableDataElement), (elem) =>
    getComputedStyle(elem, ':before')
  );

  expect(content).toMatchInlineSnapshot(`"counter(table-row)"`);
});

it('does not render the row number on the second cell', async () => {
  const { getByText } = render(
    <table>
      <tbody>
        <tr>
          <th>
            <TableData isFirstOfType>Td Element</TableData>
          </th>
          <th>
            <TableData>Td Element2</TableData>
          </th>
        </tr>
      </tbody>
    </table>
  );
  const { select } = await domToPlaywright(page, document);

  const tableDataElement = getByText('Td Element2').closest('div')!;

  const { content } = await page.$eval(select(tableDataElement), (elem) =>
    getComputedStyle(elem, ':before')
  );

  expect(content).toBe('none');
});
