import { render } from '@testing-library/react';
import { Normal } from './Strikethrough.stories';

describe('Strikethrough Leaf', () => {
  it('renders the text', () => {
    const { getByText } = render(<Normal text="Strikethrough" />);
    getByText('Strikethrough');
  });
});
