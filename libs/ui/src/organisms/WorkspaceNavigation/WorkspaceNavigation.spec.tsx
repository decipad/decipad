import { noop } from '@decipad/utils';
import { act, render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { WorkspaceNavigation } from './WorkspaceNavigation';

// jest.mock('@decipad/graphql-client', () => ({
//   useAuthenticationState: () => ({ currentUser: user }),
// }));

jest.mock('../WorkspaceAccount/WorkspaceAccount');

// const user = {
//   id: 'id',
//   email: 'decipad@decipad.com',
//   name: 'Test user',
// };

it('renders navigation links', async () => {
  const { getByText } = await act(() =>
    render(
      <DndProvider backend={HTML5Backend}>
        <BrowserRouter>
          <WorkspaceNavigation
            activeWorkspace={{
              id: '42',
              sections: [],
            }}
            onDeleteSection={noop}
            onCreateSection={() => new Promise(noop)}
            onUpdateSection={() => new Promise(noop)}
          />
        </BrowserRouter>
      </DndProvider>
    )
  );
  expect(getByText(/notebook/i).closest('a')).toHaveAttribute(
    'href',
    expect.stringContaining('42')
  );
});
