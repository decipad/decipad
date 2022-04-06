import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';
import { mockConsoleWarn } from '@decipad/testutils';
import { applyCssVars, findParentWithStyle } from '@decipad/dom-test-utils';
import { AutoCompleteMenuItem } from './AutoCompleteMenuItem';

const props: ComponentProps<typeof AutoCompleteMenuItem> = {
  kind: 'variable',
  identifier: 'MyVariable',
};

mockConsoleWarn();
let cleanup: undefined | (() => void);
afterEach(() => cleanup?.());

it('shows a pseudo-focused state', async () => {
  const { rerender, getByText } = render(
    <AutoCompleteMenuItem {...props} focused={false} />
  );
  cleanup = await applyCssVars();
  const normalBackgroundColor = findParentWithStyle(
    getByText('Title'),
    'backgroundColor'
  )!.backgroundColor;
  cleanup();

  rerender(<AutoCompleteMenuItem {...props} focused />);
  cleanup = await applyCssVars();
  const focusedBackgroundColor = findParentWithStyle(
    getByText('Title'),
    'backgroundColor'
  )!.backgroundColor;

  expect(focusedBackgroundColor).not.toEqual(normalBackgroundColor);
});

describe('an execute event', () => {
  it('is emitted on click', () => {
    const handleExecute = jest.fn();
    const { getByText } = render(
      <AutoCompleteMenuItem
        {...props}
        onExecute={handleExecute}
      />
    );

    userEvent.click(getByText('Title'));
    expect(handleExecute).toHaveBeenCalled();
  });

  it('is emitted on pressing enter when focused', () => {
    const handleExecute = jest.fn();
    render(
      <AutoCompleteMenuItem
        {...props}
        focused
        onExecute={handleExecute}
      />
    );

    userEvent.keyboard(`{enter}`);
    expect(handleExecute).toHaveBeenCalled();
  });
  it('is not emitted when not focused', () => {
    const handleExecute = jest.fn();
    render(
      <AutoCompleteMenuItem
        {...props}
        focused={false}
        onExecute={handleExecute}
      />
    );

    userEvent.keyboard('{enter}');
    expect(handleExecute).not.toHaveBeenCalled();
  });
  it('is not emitted when holding shift', () => {
    const handleExecute = jest.fn();
    render(
      <AutoCompleteMenuItem
        {...props}
        focused
        onExecute={handleExecute}
      />
    );

    userEvent.keyboard('{shift}{enter}');
    expect(handleExecute).not.toHaveBeenCalled();
  });
});
