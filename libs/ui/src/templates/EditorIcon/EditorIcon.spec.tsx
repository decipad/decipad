import { render, screen } from '@testing-library/react';
import { ComponentProps } from 'react';
import { EditorIcon } from '..';

const props: ComponentProps<typeof EditorIcon> = {
  icon: 'Spider',
  color: 'Sun',
};

it('renders the initial icon', () => {
  render(<EditorIcon {...props} icon="Spider" />);

  expect(screen.getByTitle(/spider/i)).toBeInTheDocument();
});

it('has a popup', () => {
  render(<EditorIcon {...props} readOnly={false} />);
  expect(screen.getByRole('button')).toBeInTheDocument();
});
