import { StarterChecklistType } from '@decipad/react-contexts';
import { noop } from '@decipad/utils';
import { render } from '@testing-library/react';
import { cloneDeep } from 'lodash';
import { StarterChecklist } from './StarterChecklist';

const testChecklist: StarterChecklistType = {
  items: {
    exp: {
      text: 'Widget text',
      state: false,
      type: 'interaction',
    },
    p: {
      text: 'Text creation text',
      state: false,
      type: 'creation',
    },
    code_line: {
      text: 'Codeline creation text',
      state: false,
      type: 'creation',
    },
  },
  hidden: false,
  completed: false,
};

it('renders the full checklist menu', () => {
  const { getByText } = render(
    <StarterChecklist
      show={true}
      setShow={noop}
      checklist={testChecklist}
      completed={false}
    />
  );

  expect(getByText('Widget text')).toBeVisible();
  expect(getByText('Text creation text')).toBeVisible();
  expect(getByText('Codeline creation text')).toBeVisible();
});

it('shows text NOT crossed out when state is false', () => {
  const { getByText } = render(
    <StarterChecklist
      show={true}
      setShow={noop}
      checklist={testChecklist}
      completed={false}
    />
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
  crossedChecklist.items.exp.state = true;

  const { getByText } = render(
    <StarterChecklist
      show={true}
      setShow={noop}
      checklist={crossedChecklist}
      completed={false}
    />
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
    <StarterChecklist
      show={true}
      setShow={noop}
      checklist={testChecklist}
      completed={false}
    />
  );

  getByText('Starter Checklist').click();

  expect(getByText('Widget text')).not.toBeVisible();
  expect(getByText('Text creation text')).not.toBeVisible();
  expect(getByText('Codeline creation text')).not.toBeVisible();
});
