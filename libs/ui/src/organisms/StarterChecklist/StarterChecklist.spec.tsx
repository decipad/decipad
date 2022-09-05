import { StarterChecklistType } from '@decipad/react-contexts';
import { noop } from '@decipad/utils';
import { render } from '@testing-library/react';
import { cloneDeep } from 'lodash';
import { StarterChecklist } from './StarterChecklist';

const testChecklist: StarterChecklistType = {
  items: {
    widget: {
      text: 'Widget text',
      state: false,
    },
    textCreation: {
      text: 'Text creation text',
      state: false,
    },
    codelineCreation: {
      text: 'Codeline creation text',
      state: false,
    },
  },
};

it('renders the full checklist menu', () => {
  const { getByText } = render(
    <StarterChecklist show={true} setShow={noop} checklist={testChecklist} />
  );

  expect(getByText('Widget text')).toBeVisible();
  expect(getByText('Text creation text')).toBeVisible();
  expect(getByText('Codeline creation text')).toBeVisible();
});

it('shows text NOT crossed out when state is false', () => {
  const { getByText } = render(
    <StarterChecklist show={true} setShow={noop} checklist={testChecklist} />
  );

  expect(getByText('Widget text')).not.toHaveStyle(
    'text-decoration: line-through;'
  );
  expect(getByText('Text creation text')).not.toHaveStyle(
    'text-decoration: line-through;'
  );
  expect(getByText('Codeline creation text')).not.toHaveStyle(
    'text-decoration: line-through;'
  );
});

it('shows text crossed out when state is true', () => {
  const crossedChecklist = cloneDeep(testChecklist);
  crossedChecklist.items.widget.state = true;

  const { getByText } = render(
    <StarterChecklist show={true} setShow={noop} checklist={crossedChecklist} />
  );

  expect(getByText('Widget text')).toHaveStyle(
    'text-decoration: line-through;'
  );
  expect(getByText('Text creation text')).not.toHaveStyle(
    'text-decoration: line-through;'
  );
  expect(getByText('Codeline creation text')).not.toHaveStyle(
    'text-decoration: line-through;'
  );
});

it('collapses when "Starter Checklist" is clicked', () => {
  const { getByText } = render(
    <StarterChecklist show={true} setShow={noop} checklist={testChecklist} />
  );

  getByText('Starter Checklist').click();

  expect(getByText('Widget text')).not.toBeVisible();
  expect(getByText('Text creation text')).not.toBeVisible();
  expect(getByText('Codeline creation text')).not.toBeVisible();
});
