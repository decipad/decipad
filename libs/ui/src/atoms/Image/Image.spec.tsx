import { render } from '@testing-library/react';
import { Image } from './Image';

it('renders the image', () => {
  const { container } = render(<Image url="foo"></Image>);
  expect(container).toContainHTML('<img src="foo">');
});
