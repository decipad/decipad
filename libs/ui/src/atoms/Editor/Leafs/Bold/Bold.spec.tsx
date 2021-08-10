import { render } from '@testing-library/react';
import { Normal } from './Bold.stories';

describe('Bold Leaf', () => {
  it('renders the text', () => {
    const { getByText } = render(<Normal text="Bold" />);
    getByText('Bold');
  });
});
