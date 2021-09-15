import { render } from '@testing-library/react';
import { TdElement } from './Td';

describe('Editor Td Element', () => {
  it('renders the text', () => {
    const { getByText } = render(
      <TdElement
        attributes={{ 'data-slate-leaf': true, 'data-slate-node': 'element' }}
        leaf={{ text: '' }}
        text={{ text: '' }}
        nodeProps={{ styles: { root: { css: null } } }}
      >
        Td Element
      </TdElement>
    );

    expect(getByText('Td Element')).toBeVisible();
  });
});
