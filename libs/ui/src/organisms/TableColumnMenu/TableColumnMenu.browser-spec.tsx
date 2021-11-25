import { fireEvent, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import domToPlaywright from 'dom-to-playwright';
import { act } from 'react-dom/test-utils';
import { grey100 } from '../../primitives';

import { TableColumnMenu, TableCellType } from './TableColumnMenu';

describe('type', () => {
  const types: [TableCellType, string][] = [
    ['string', 'Text'],
    ['number', 'Number'],
    ['date/time', 'Time'],
    ['date/day', 'Day'],
    ['date/month', 'Month'],
    ['date/year', 'Year'],
  ];

  it.each(types)('selects type %s', async (type, textContent) => {
    await act(async () => {
      const { findByRole, findByText, getByText } = render(
        <TableColumnMenu trigger={<button>trigger</button>} type={type} />
      );

      // Open every dropdown
      fireEvent.pointerDown(getByText('trigger'));
      userEvent.click(await findByText(/change type/i));
      userEvent.click(await findByText(/date/i));

      const { select } = await domToPlaywright(page, document);

      const menuItem = await findByRole(
        (role, element) =>
          role === 'menuitem' && element?.textContent?.includes(textContent)
      );
      const { backgroundColor } = await page.$eval(
        select(menuItem),
        (element) => getComputedStyle(element)
      );

      expect(backgroundColor).toBe(grey100.rgb);
    });
  });
});
