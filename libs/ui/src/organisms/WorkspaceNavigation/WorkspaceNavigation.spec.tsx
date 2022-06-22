import { render, screen } from '@testing-library/react';
import { WorkspaceNavigation } from './WorkspaceNavigation';

it('renders navigation links', () => {
  render(<WorkspaceNavigation activeWorkspace={{ id: '42' }} />);
  expect(screen.getAllByRole('listitem')).toHaveLength(4);
  expect(screen.getByText(/notebook/i).closest('a')).toHaveAttribute(
    'href',
    expect.stringContaining('42')
  );
  expect(screen.getByText(/discord/i).closest('a')).toHaveAttribute('href');
  expect(screen.getByText(/preference/i).closest('a')).toHaveAttribute(
    'href',
    expect.stringContaining('42')
  );
});
