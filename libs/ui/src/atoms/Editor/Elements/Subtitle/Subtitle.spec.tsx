import { render } from '@testing-library/react';
import { SubtitleElement } from './Subtitle';

describe('Editor Subtitle Element', () => {
  it('renders the text', () => {
    const { getByText } = render(
      <SubtitleElement data-slate-leaf={true} data-slate-node="element">
        Subtitle Element
      </SubtitleElement>
    );

    expect(getByText('Subtitle Element')).toBeVisible();
  });
});
