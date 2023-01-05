import { noop } from '@decipad/utils';
import { render } from '@testing-library/react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { BrowserRouter } from 'react-router-dom';
import { WorkspaceNavigation } from './WorkspaceNavigation';

it('renders navigation links', () => {
  const { getByText } = render(
    <DndProvider backend={HTML5Backend}>
      <WorkspaceNavigation
        activeWorkspace={{ id: '42', sections: [] }}
        onDeleteSection={noop}
        onCreateSection={() => new Promise(noop)}
        onUpdateSection={() => new Promise(noop)}
      />
    </DndProvider>,
    { wrapper: BrowserRouter }
  );
  expect(getByText(/notebook/i).closest('a')).toHaveAttribute(
    'href',
    expect.stringContaining('42')
  );
});
