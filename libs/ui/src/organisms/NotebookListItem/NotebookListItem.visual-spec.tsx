import { findParentWithStyle } from '@decipad/dom-test-utils';
import { render, screen, waitFor } from '@testing-library/react';
import domToPlaywright from 'dom-to-playwright';
import { ComponentProps } from 'react';
import { NotebookListItem } from './NotebookListItem';

const props: ComponentProps<typeof NotebookListItem> = {
  id: 'my-notebook',
  name: 'My Notebook',
  exportFileName: '',
  exportHref: '',
  icon: 'Rocket',
  iconColor: 'Catskill',
};

describe('without a description', () => {
  test('the title occupies the combined space', async () => {
    const { rerender } = render(
      <NotebookListItem
        {...props}
        name="My Notebook"
        description="The Description"
      />
    );
    const { select, update } = await domToPlaywright(page, document);
    const { y: titleY } = (await (await page.$(
      select(screen.getByText('My Notebook'))
    ))!.boundingBox())!;
    const { y: descriptionY } = (await (await page.$(
      select(screen.getByText('The Description'))
    ))!.boundingBox())!;
    const { y: descriptionY } = (await (await page.$(
      select(getByText('The Description'))
    ))!.boundingBox())!;

    rerender(
      <NotebookListItem {...props} name="My Notebook" description={undefined} />
    );
    update(document);
    const { y: combinedY } = (await (await page.$(
      select(screen.getByText('My Notebook'))
    ))!.boundingBox())!;

    expect(combinedY).toBeGreaterThan(titleY);
    expect(combinedY).toBeLessThan(descriptionY);
  });
});

it('shows the actions menu button on hover', async () => {
  render(<NotebookListItem {...props} name="My Notebook" />);
  const { select } = await domToPlaywright(page, document);

  expect(
    await page.$eval(
      select(
        findParentWithStyle(screen.getByTitle(/ellipsis/i), 'opacity')!.element
      ),
      (button) => getComputedStyle(button).opacity
    )
  ).toBe('0');

  await page.hover(select(screen.getByText('My Notebook')));
  await waitFor(async () => {
    expect(
      await page.$eval(
        select(
          findParentWithStyle(screen.getByTitle(/ellipsis/i), 'opacity')!
            .element
        ),
        (button) => getComputedStyle(button).opacity
      )
    ).toBe('1');
  });
});

it('keeps showing the actions menu button when the menu is open', async () => {
  render(
    <>
      <p>somewhere else</p>
      <NotebookListItem {...props} name="My Notebook" actionsOpen />
    </>
  );
  const { select } = await domToPlaywright(page, document);

  await page.hover(select(screen.getByText('somewhere else')));
  expect(
    await page.$eval(
      select(
        findParentWithStyle(screen.getByTitle(/ellipsis/i), 'opacity')!.element
      ),
      (button) => getComputedStyle(button).opacity
    )
  ).toBe('1');
});
