import { render } from '@testing-library/react';
import { parseOneBlock, runCode } from '@decipad/language';

import { InlineCodeResult } from './InlineCodeResult';

const literal = '10';
const literalAssign = 'A = 10';
const sum = '9 + 1';
const multiLine = '9 \n+ \n1';

async function getPropsForCode(code: string) {
  const statement = parseOneBlock(code).args[0];
  const result = await runCode(code);
  return { statement, type: result.type, value: result.value };
}

it('renders nothing on invalid blocks', async () => {
  const { container } = render(
    <InlineCodeResult {...await getPropsForCode(literal)} statement={null} />
  );

  expect(container.firstChild).toBeEmptyDOMElement();
});

it('renders nothing on literal value statements', async () => {
  const { container } = render(
    <InlineCodeResult {...await getPropsForCode(literal)} />
  );

  expect(container.firstChild).toBeEmptyDOMElement();
});

it('renders nothing on literal value assignment statements', async () => {
  const { container } = render(
    <InlineCodeResult {...await getPropsForCode(literalAssign)} />
  );

  expect(container.firstChild).toBeEmptyDOMElement();
});

it('renders the result of any other kind of statements', async () => {
  const { getByText } = render(
    <InlineCodeResult {...await getPropsForCode(sum)} />
  );

  expect(getByText('10')).toBeVisible();
});

it('renders multi-line statements result in multiple rows', async () => {
  const { getByText } = render(
    <InlineCodeResult {...await getPropsForCode(multiLine)} />
  );

  expect(getComputedStyle(getByText('10').closest('div')!)).toHaveProperty(
    'grid-row',
    '1/3'
  );
});
