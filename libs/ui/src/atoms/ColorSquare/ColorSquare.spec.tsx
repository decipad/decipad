import { render } from '@testing-library/react';
import { orange300 } from '../../primitives';
import { ColorSquare } from './ColorSquare';

describe('Color square', () => {
  it('renders the color prop as the background', () => {
    const { getByRole } = render(<ColorSquare color={orange300.rgb} />);

    expect(getComputedStyle(getByRole('option')).backgroundColor).toBe(
      orange300.rgb
    );
  });
});
