import { render, screen } from '@testing-library/react';
import { ComponentProps } from 'react';
import { ClosableModal } from './ClosableModal';

const props: ComponentProps<typeof ClosableModal> = {
  Heading: 'h1',
  title: 'Title',
  children: 'Content',
  closeAction: '/',
};

it('renders a dialog with the children', () => {
  render(<ClosableModal {...props}>Content</ClosableModal>);
  expect(screen.getByRole('dialog')).toHaveTextContent(/Content/);
});

it('renders a dialog with the title', () => {
  render(<ClosableModal {...props} title="Title" />);
  expect(screen.getByRole('dialog')).toHaveTextContent(/Title/);
});
