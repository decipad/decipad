import { Children } from 'react';
import { DraggableBlock } from '../block-management';
import type { PlateComponent } from '@decipad/editor-types';
import { ELEMENT_LAYOUT } from '@decipad/editor-types';
import { Layout as UILayout } from '@decipad/ui';
import { LayoutColumn } from './LayoutColumn';
import { useSelected } from 'slate-react';
import { InsideLayoutContext } from '@decipad/react-contexts';

export const Layout: PlateComponent = ({ attributes, children, element }) => {
  if (!element || element.type !== ELEMENT_LAYOUT) {
    throw new Error('Layout is meant to render columns elements');
  }
  if ('data-slate-leaf' in attributes) {
    throw new Error('Layout is not a leaf');
  }

  const selected = useSelected();

  const dependencyId = element.children.map((child) => child.id);

  return (
    <DraggableBlock
      blockKind="layout"
      element={element}
      fullWidth={element.width === 'full'}
      dependencyId={dependencyId}
      {...attributes}
    >
      <InsideLayoutContext.Provider value={true}>
        <UILayout>
          {Children.map(children, (child, index) => (
            <LayoutColumn
              element={element.children[index]}
              layoutSelected={selected}
            >
              {child}
            </LayoutColumn>
          ))}
        </UILayout>
      </InsideLayoutContext.Provider>
    </DraggableBlock>
  );
};
