import { findParentWithStyle } from '@decipad/dom-test-utils';
import { render } from '@testing-library/react';
import { Block } from './Block';

it('renders children', () => {
  const { getByText } = render(
    <Block blockKind="paragraph">
      <span>children</span>
    </Block>
  );
  expect(getByText('children')).toBeVisible();
});

it('renders paddings', () => {
  const { getByText, rerender } = render(
    <Block blockKind="blockquote">
      <span>children</span>
    </Block>
  );
  const blockQuotePadding = findParentWithStyle(
    getByText('children'),
    'paddingTop'
  )?.paddingTop;

  rerender(
    <Block blockKind="codeBlock">
      <span>children</span>
    </Block>
  );
  const codeBlockPadding = findParentWithStyle(
    getByText('children'),
    'paddingTop'
  )?.paddingTop;

  expect(blockQuotePadding).not.toEqual(codeBlockPadding);
});
