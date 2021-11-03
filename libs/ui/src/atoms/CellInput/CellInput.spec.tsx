import { render, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { CellInput } from './CellInput';
import { noop } from '../../utils';

const falsyFn = () => true;

describe('Cell contents', () => {
  it('renders the cell text', () => {
    const { getByRole } = render(
      <CellInput onChange={noop} validate={falsyFn} value="Inner text" />
    );

    expect(getByRole('textbox')).toBeVisible();
  });

  it('submits a new value when blurring', async () => {
    const onChange = jest.fn();
    const { getByRole } = render(
      <CellInput validate={falsyFn} value="text" onChange={onChange} />
    );

    userEvent.type(getByRole('textbox'), ' newtext');
    fireEvent.blur(getByRole('textbox'));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('text newtext');
  });

  it('submits a new value when pressing enter', async () => {
    const onChange = jest.fn();
    const { getByRole } = render(
      <CellInput validate={falsyFn} value="text" onChange={onChange} />
    );

    userEvent.type(getByRole('textbox'), ' newtext');
    fireEvent.keyDown(getByRole('textbox'), { key: 'Enter' });

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('text newtext');
  });

  it('takes a new value from the props', async () => {
    const { getByRole, rerender } = render(
      <CellInput onChange={noop} validate={falsyFn} value="old" />
    );

    const text = () => (getByRole('textbox') as HTMLInputElement).value;

    expect(text()).toEqual('old');

    rerender(<CellInput onChange={noop} validate={falsyFn} value="new" />);

    expect(text()).toEqual('new');
  });
});

describe('validate prop', () => {
  it('validates the input before submitting', async () => {
    const validate = jest.fn(() => true);
    const { getByRole, rerender } = render(
      <CellInput onChange={noop} validate={validate} value="" />
    );

    userEvent.type(getByRole('textbox'), 'text');
    fireEvent.blur(getByRole('textbox'));

    expect(validate).toHaveBeenCalledTimes(1);
    expect(validate).toHaveBeenCalledWith('text');
    expect((getByRole('textbox') as HTMLInputElement).value).toBe('text');

    const noValidate = jest.fn(() => false);
    rerender(<CellInput onChange={noop} validate={noValidate} value="" />);

    userEvent.type(getByRole('textbox'), 'text');
    fireEvent.blur(getByRole('textbox'));

    expect(noValidate).toHaveBeenCalledTimes(1);
    expect((getByRole('textbox') as HTMLInputElement).value).toBe('');
  });
});
