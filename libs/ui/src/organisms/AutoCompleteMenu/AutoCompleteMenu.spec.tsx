import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AutoCompleteMenu } from './AutoCompleteMenu';

const identifiers = ['OneVar', 'OtherVar', 'AnotherVar'].map((n) => ({
  kind: 'variable' as const,
  identifier: n,
}));

it('renders menuitems triggering different commands', () => {
  const handleExecute = jest.fn();
  const { getByText } = render(
    <AutoCompleteMenu onExecuteItem={handleExecute} identifiers={identifiers} />
  );

  userEvent.click(getByText(/One/i));
  expect(handleExecute).toHaveBeenLastCalledWith(
    expect.stringContaining('One')
  );

  userEvent.click(getByText(/Another/));
  expect(handleExecute).toHaveBeenLastCalledWith(
    expect.stringContaining('Another')
  );
});

it('focuses menuitems using the arrow keys', () => {
  const handleExecute = jest.fn();
  render(
    <AutoCompleteMenu onExecuteItem={handleExecute} identifiers={identifiers} />
  );

  userEvent.keyboard('{arrowdown}{enter}');
  expect(handleExecute).toHaveBeenCalledTimes(1);

  userEvent.keyboard('{arrowdown}{enter}');
  expect(handleExecute).toHaveBeenCalledTimes(2);

  const [[firstCommand], [secondCommand]] = handleExecute.mock.calls;
  expect(secondCommand).not.toEqual(firstCommand);

  userEvent.keyboard('{arrowup}{enter}');
  expect(handleExecute).toHaveBeenCalledTimes(3);

  const [, , [thirdCommand]] = handleExecute.mock.calls;
  expect(thirdCommand).toEqual(firstCommand);
});
it('does not focus menuitems when holding shift', () => {
  const handleExecute = jest.fn();
  render(
    <AutoCompleteMenu onExecuteItem={handleExecute} identifiers={identifiers} />
  );

  userEvent.keyboard('{shift}{arrowdown}{/shift}{enter}');
  expect(handleExecute).not.toBeCalled();
});
it('focuses menuitems using tab and shift+tab', () => {
  const handleExecute = jest.fn();
  render(
    <AutoCompleteMenu onExecuteItem={handleExecute} identifiers={identifiers} />
  );

  userEvent.tab();
  userEvent.keyboard('{enter}');
  expect(handleExecute).toHaveBeenCalledTimes(1);

  userEvent.tab();
  userEvent.keyboard('{enter}');
  expect(handleExecute).toHaveBeenCalledTimes(2);

  const [[firstCommand], [secondCommand]] = handleExecute.mock.calls;
  expect(secondCommand).not.toEqual(firstCommand);

  userEvent.tab({ shift: true });
  userEvent.keyboard('{enter}');
  expect(handleExecute).toHaveBeenCalledTimes(3);

  const [, , [thirdCommand]] = handleExecute.mock.calls;
  expect(thirdCommand).toEqual(firstCommand);
});

describe('search', () => {
  it('filters out non-matching groups and items', () => {
    const { getByText, getAllByRole } = render(
      <AutoCompleteMenu search="One" identifiers={identifiers} />
    );

    expect(getAllByRole('group')).toHaveLength(1);
    expect(getAllByRole('menuitem')).toHaveLength(1);

    expect(getByText(/secondary.+heading/i)).toBeInTheDocument();
  });

  it('affects arrow key selection', () => {
    const handleExecute = jest.fn();
    const { getAllByRole } = render(
      <AutoCompleteMenu
        identifiers={identifiers}
        search="One"
        onExecuteItem={handleExecute}
      />
    );

    expect(getAllByRole('menuitem')).toHaveLength(1);

    userEvent.keyboard('{arrowdown}{enter}');
    expect(handleExecute).toHaveBeenCalledTimes(1);
    const [[firstCommand]] = handleExecute.mock.calls;
    handleExecute.mockClear();

    userEvent.keyboard('{arrowdown}{enter}');
    expect(handleExecute).toHaveBeenCalledTimes(1);
    const [[secondCommand]] = handleExecute.mock.calls;

    expect(secondCommand).toEqual(firstCommand);
  });

  it('resets the selection when changing', () => {
    const handleExecute = jest.fn();
    const { rerender } = render(
      <AutoCompleteMenu
        identifiers={identifiers}
        onExecuteItem={handleExecute}
      />
    );

    userEvent.keyboard('{arrowdown}');
    rerender(
      <AutoCompleteMenu
        identifiers={identifiers}
        onExecuteItem={handleExecute}
        search="a"
      />
    );
    userEvent.keyboard('{enter}');
    expect(handleExecute).not.toHaveBeenCalled();
  });
});
