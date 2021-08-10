import { render } from '@testing-library/react';
import { Normal } from './Italic.stories';

describe('Italic Leaf', () => {
  it('renders the text', () => {
    const { getByText } = render(<Normal text="Italic" />);
    getByText('Italic');
  });
});
