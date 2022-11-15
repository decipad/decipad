import { render, screen } from '@testing-library/react';
import { colorSwatches } from '../../utils';
import { ColorStatus } from './ColorStatus';

describe('Color status', () => {
  it('renders the color status as the background', () => {
    render(<ColorStatus name={'To Do'} selected={false} />);
    expect(getComputedStyle(screen.getByRole('span')).backgroundColor).toBe(
      colorSwatches.Catskill.base.rgb
    );
  });
});
