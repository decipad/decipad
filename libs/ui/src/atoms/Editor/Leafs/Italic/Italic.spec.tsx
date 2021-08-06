import { render } from '@testing-library/react';
import { Default } from './Italic.stories';

describe('Italic Leaf', () => {
  it('renders the text', () => {
    const { getByText } = render(<Default text="Italic" />);
    getByText('Italic');
  });
});
