import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getIcon } from '../../icons/icons';
import { baseSwatches } from '../../primitives';
import { IconPopover } from './IconPopover';

const trigger = <span>{getIcon('Refresh')}</span>;

describe('Icon Popover Molecule', () => {
  it('renders the initial colour', () => {
    const { getByRole } = render(
      <IconPopover trigger={trigger} initialColor="Sun" />
    );

    expect(getComputedStyle(getByRole('button')).backgroundColor).toBe(
      baseSwatches.Sun.rgb
    );
  });

  it('renders the initial icon', () => {
    const { getByTitle } = render(
      <IconPopover trigger={trigger} initialIcon="Spider" />
    );

    expect(getByTitle(/spider/i)).toBeInTheDocument();
  });

  it('emits the icon onchange when called', async () => {
    const handler = jest.fn();

    const { getByRole, getByTitle } = render(
      <IconPopover trigger={trigger} onChangeIcon={handler} />
    );

    await userEvent.click(getByRole('button'));

    await userEvent.click(getByTitle(/spider/i));

    expect(handler).toHaveBeenCalledWith('Spider');
  });

  it('emits the color onchange when called', async () => {
    const handler = jest.fn();

    const { getByRole } = render(
      <IconPopover trigger={trigger} onChangeColor={handler} />
    );

    await userEvent.click(getByRole('button'));

    await userEvent.click(getByRole('button', { name: 'Sun' }));

    expect(handler).toHaveBeenCalledWith('Sun');
  });
});
