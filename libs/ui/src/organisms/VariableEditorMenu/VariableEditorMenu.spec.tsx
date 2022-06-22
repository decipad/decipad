import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';
import { VariableEditorMenu } from './VariableEditorMenu';

const props: ComponentProps<typeof VariableEditorMenu> = {
  trigger: <button>trigger</button>,
  variant: 'expression',
};

it('renders trigger icon', () => {
  render(<VariableEditorMenu {...props} />);
  expect(screen.getByText('trigger')).toBeInTheDocument();
});

it('renders the menu when trigger is clicked', async () => {
  render(<VariableEditorMenu {...props} />);
  expect(screen.queryAllByRole('menuitem')).toHaveLength(0);

  await userEvent.click(await screen.findByText(/trigger/i));

  expect(await screen.findAllByRole('menuitem')).not.toHaveLength(0);
});

describe('variant prop', () => {
  it('renders different items depending on the variant', async () => {
    const { rerender } = render(
      <VariableEditorMenu {...props} variant="expression" />
    );
    await userEvent.click(await screen.findByText(/trigger/i));
    const expressionMenuItems = await screen.findAllByRole('menuitem');

    rerender(<VariableEditorMenu {...props} variant="slider" />);
    const sliderMenuItems = await screen.findAllByRole('menuitem');

    expect(expressionMenuItems).not.toHaveLength(0);
    expect(sliderMenuItems).not.toHaveLength(0);
    expect(expressionMenuItems.length).not.toBe(sliderMenuItems.length);
  });
});

describe.each([
  ['onCopy', /copy/i],
  ['onDelete', /delete/i],
])('%s prop', (prop, text) => {
  it('gets called when the respective item is clicked', async () => {
    const testProp = {
      [prop]: jest.fn(),
    };
    render(<VariableEditorMenu {...props} {...testProp} />);

    await userEvent.click(await screen.findByText(/trigger/i), {
      pointerEventsCheck: 0,
    });
    await userEvent.click(await screen.findByText(text), {
      pointerEventsCheck: 0,
    });
    expect(testProp[prop]).toHaveBeenCalledTimes(1);
  });
});

it('errors when max is lower than min', async () => {
  render(<VariableEditorMenu {...props} variant="slider" max="0" min="10" />);

  await userEvent.click(await screen.findByText(/trigger/i), {
    pointerEventsCheck: 0,
  });
  await userEvent.hover(await screen.findByDisplayValue('0'), {
    pointerEventsCheck: 0,
  });
  expect(await screen.findByText(/bigger.+than.+10/i)).toBeInTheDocument();

  await userEvent.hover(await screen.findByDisplayValue('10'), {
    pointerEventsCheck: 0,
  });
  expect(await screen.findByText(/lower.+than.+0/i)).toBeInTheDocument();
});

it('errors when step is lower or equal than zero', async () => {
  const { rerender } = render(
    <VariableEditorMenu {...props} variant="slider" min="5" max="10" step="0" />
  );

  await userEvent.click(await screen.findByText(/trigger/i), {
    pointerEventsCheck: 0,
  });
  await userEvent.hover(await screen.findByDisplayValue('0'), {
    pointerEventsCheck: 0,
  });
  expect(await screen.findByText(/bigger.+than.+0/i)).toBeInTheDocument();

  rerender(
    <VariableEditorMenu
      {...props}
      variant="slider"
      min="5"
      max="10"
      step="-1"
    />
  );

  await userEvent.hover(await screen.findByDisplayValue('-1'), {
    pointerEventsCheck: 0,
  });
  expect(await screen.findByText(/bigger.+than.+0/i)).toBeInTheDocument();
});

it('errors when step is bigger than the difference between min and max', async () => {
  render(
    <VariableEditorMenu {...props} variant="slider" min="5" max="10" step="6" />
  );

  await userEvent.click(await screen.findByText(/trigger/i), {
    pointerEventsCheck: 0,
  });
  await userEvent.hover(await screen.findByDisplayValue('6'), {
    pointerEventsCheck: 0,
  });
  expect(await screen.findByText(/lower.+than.+5/i)).toBeInTheDocument();
});
