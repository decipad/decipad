import { render } from '@testing-library/react';
import { baseSwatches } from '../../primitives';
import { EditorIconPopover } from './EditorIconPopover';

describe('Editor Icon Popover Organism', () => {
  it('renders the initial colour', () => {
    const { getByRole } = render(<EditorIconPopover initialColor="Sun" />);

    expect(getComputedStyle(getByRole('button')).backgroundColor).toBe(
      baseSwatches.Sun.rgb
    );
  });

  it('renders the initial icon', () => {
    const { getByTitle } = render(<EditorIconPopover initialIcon="Spider" />);

    expect(getByTitle(/spider/i)).toBeInTheDocument();
  });
});
