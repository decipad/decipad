import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EditorIcon } from '..';
import { baseSwatches } from '../../primitives';

describe('Icon Popover Molecule', () => {
  it('renders the initial colour', () => {
    const { getByRole } = render(<EditorIcon initialColor="Sun" />);

    expect(getComputedStyle(getByRole('button')).backgroundColor).toBe(
      baseSwatches.Sun.rgb
    );
  });

  it('renders the initial icon', () => {
    const { getByTitle } = render(<EditorIcon initialIcon="Spider" />);

    expect(getByTitle(/spider/i)).toBeInTheDocument();
  });

  it('emits the icon onchange when called', async () => {
    const handler = jest.fn();

    const { getByRole, getByTitle } = render(<EditorIcon saveIcon={handler} />);

    await userEvent.click(getByRole('button'));

    await userEvent.click(getByTitle(/spider/i));

    expect(handler).toHaveBeenCalledWith('Spider');
  });

  it('emits the color onchange when called', async () => {
    const handler = jest.fn();

    const { getByRole } = render(<EditorIcon saveColor={handler} />);

    await userEvent.click(getByRole('button'));

    await userEvent.click(getByRole('button', { name: 'Sun' }));

    expect(handler).toHaveBeenCalledWith('Sun');
  });
});
