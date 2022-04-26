import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';
import { EditorIcon } from '..';
import { baseSwatches } from '../../primitives';

const props: ComponentProps<typeof EditorIcon> = {
  icon: 'Spider',
  color: 'Sun',
};

describe('Icon Popover Molecule', () => {
  it('renders the initial icon', () => {
    const { getByTitle } = render(<EditorIcon {...props} icon="Spider" />);

    expect(getByTitle(/spider/i)).toBeInTheDocument();
  });

  it('renders the initial colour', () => {
    const { getByRole } = render(<EditorIcon {...props} color="Sun" />);

    expect(getComputedStyle(getByRole('button')).backgroundColor).toBe(
      baseSwatches.Sun.rgb
    );
  });

  it('emits the icon onchange when called', async () => {
    const handler = jest.fn();

    const { getByRole, getByTitle } = render(
      <EditorIcon {...props} onChangeIcon={handler} />
    );

    await userEvent.click(getByRole('button'));

    await userEvent.click(getByTitle(/spider/i));

    expect(handler).toHaveBeenCalledWith('Spider');
  });

  it('emits the color onchange when called', async () => {
    const handler = jest.fn();

    const { getByRole } = render(
      <EditorIcon {...props} onChangeColor={handler} />
    );

    await userEvent.click(getByRole('button'));

    await userEvent.click(getByRole('button', { name: 'Sun' }));

    expect(handler).toHaveBeenCalledWith('Sun');
  });
});
