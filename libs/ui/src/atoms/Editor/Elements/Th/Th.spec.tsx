import { render } from '@testing-library/react';
import { ThElement } from './Th';

describe('Editor Th Element', () => {
  it('renders the text', () => {
    const { getByText } = render(
      <ThElement
        attributes={{ 'data-slate-leaf': true, 'data-slate-node': 'element' }}
        leaf={{ text: '' }}
        text={{ text: '' }}
        nodeProps={{ styles: { root: { css: null } } }}
      >
        Th Element
      </ThElement>
    );

    expect(getByText('Th Element')).toBeVisible();
  });
});
