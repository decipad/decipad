import { render } from '@testing-library/react';
import { LabeledInput } from './LabeledInput';

it('renders the message', () => {
  const { getByLabelText } = render(
    <LabeledInput forId="testLabelId" text="this is a label text">
      <input id="testLabelId"></input>
    </LabeledInput>
  );
  expect(getByLabelText('this is a label text:')).toBeVisible();
});
