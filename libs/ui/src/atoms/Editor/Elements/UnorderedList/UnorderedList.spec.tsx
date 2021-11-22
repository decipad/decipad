import { render } from '@testing-library/react';
import { UnorderedListElement } from './UnorderedList';

describe('Editor Unordered List Element', () => {
  it('renders the text', () => {
    const { getByText } = render(
      <UnorderedListElement data-slate-leaf={true} data-slate-node="element">
        Unordered List Element
      </UnorderedListElement>
    );

    expect(getByText('Unordered List Element')).toBeVisible();
  });
});
