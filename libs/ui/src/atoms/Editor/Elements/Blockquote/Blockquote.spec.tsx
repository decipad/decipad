import { render } from '@testing-library/react';
import { BlockquoteElement } from './Blockquote';

describe('Editor Blockquote Element', () => {
  it('renders the text', () => {
    const { getByText } = render(
      <BlockquoteElement data-slate-leaf={true} data-slate-node="element">
        Blockquote Element
      </BlockquoteElement>
    );

    expect(getByText('Blockquote Element')).toBeVisible();
  });
});
