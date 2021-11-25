import { act, render } from '@testing-library/react';
import domToPlaywright from 'dom-to-playwright';
import { grey100, white } from '../../primitives';
import { MenuWrapper as wrapper } from '../../test-utils';
import { MenuItem } from './MenuItem';

describe('selected prop', () => {
  it('does not mark the menu item as selected by default', async () => {
    // Required to avoid one of those "not wrapped in act(...)" warnings.
    await act(async () => {
      const { getByRole } = render(<MenuItem>Text</MenuItem>, {
        wrapper,
      });

      const { select } = await domToPlaywright(page, document);

      const { backgroundColor } = await page.$eval(
        select(getByRole('menuitem')),
        (element) => getComputedStyle(element)
      );

      expect(backgroundColor).toBe(white.rgb);
    });
  });

  it('marks the menu item as selected', async () => {
    await act(async () => {
      const { getByRole } = render(<MenuItem selected>Text</MenuItem>, {
        wrapper,
      });

      const { select } = await domToPlaywright(page, document);

      const { backgroundColor } = await page.$eval(
        select(getByRole('menuitem')),
        (element) => getComputedStyle(element)
      );

      expect(backgroundColor).toBe(grey100.rgb);
    });
  });
});
