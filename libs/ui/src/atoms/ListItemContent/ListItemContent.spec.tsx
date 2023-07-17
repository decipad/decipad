import { findParentWithStyle } from '@decipad/dom-test-utils';
import { render, screen } from '@testing-library/react';
import { ListItemContent } from './ListItemContent';

it('renders the children', () => {
  render(<ListItemContent>text</ListItemContent>);
  expect(screen.getByText('text')).toBeVisible();
});

describe('when active', () => {
  it('has a different background', () => {
    const { rerender } = render(<ListItemContent>text</ListItemContent>);
    const normalBoxShadow = findParentWithStyle(
      screen.getByText('text'),
      'boxShadow'
    )?.boxShadow;

    rerender(<ListItemContent>text</ListItemContent>);
    const activeBoxShadow = findParentWithStyle(
      screen.getByText('text'),
      'boxShadow'
    )?.boxShadow;
    expect(activeBoxShadow).not.toEqual(normalBoxShadow);
  });
});
