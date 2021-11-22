import { render } from '@testing-library/react';
import { TitleElement } from './Title';

describe('Editor Title Element', () => {
  it('renders the text', () => {
    const { getByText } = render(
      <TitleElement data-slate-leaf={true} data-slate-node="element">
        Title Element
      </TitleElement>
    );

    expect(getByText('Title Element')).toBeVisible();
  });
});
