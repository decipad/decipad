import { render } from '@testing-library/react';
import { Normal } from './Underline.stories';

describe('Underline Leaf', () => {
  it('renders the text', () => {
    const { getByText } = render(<Normal text="Underline" />);
    getByText('Underline');
  });
});
