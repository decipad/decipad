import { render } from '@testing-library/react';
import { orange300, orange400 } from '../../primitives';
import { ColorPicker } from './ColorPicker';

describe('Color picker', () => {
  it('renders the color prop as the background', () => {
    const { getByRole } = render(
      <ColorPicker color={orange300.rgb} border={orange400.rgb} />
    );

    expect(getComputedStyle(getByRole('option')).backgroundColor).toBe(
      orange300.rgb
    );
  });
});
