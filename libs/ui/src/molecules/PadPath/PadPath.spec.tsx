import { render } from '@testing-library/react';
import { PadPath } from '..';

describe('Pad Path', () => {
  it('renders the workspace name', () => {
    const { getByText } = render(
      <PadPath workspaceName="John's Workspace" padName="Use of funds" />
    );

    expect(getByText(/john's workspace/i)).toBeVisible();
  });

  it('renders the pad name', () => {
    const { getByText } = render(
      <PadPath workspaceName="John's Workspace" padName="Use of funds" />
    );

    expect(getByText(/use of funds/i)).toBeVisible();
  });
});
