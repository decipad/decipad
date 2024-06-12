import { DraggableBlock } from '@decipad/editor-components';
import type { PlateComponent } from '@decipad/editor-types';
import { ELEMENT_LAYOUT } from '@decipad/editor-types';
import { EditorColumns as UILayout } from '@decipad/ui';

export const Layout: PlateComponent = ({ attributes, children, element }) => {
  if (!element || element.type !== ELEMENT_LAYOUT) {
    throw new Error('Layout is meant to render columns elements');
  }
  if ('data-slate-leaf' in attributes) {
    throw new Error('Layout is not a leaf');
  }

  const dependencyId = element.children.map((child) => child.id);

  return (
    <DraggableBlock
      blockKind="layout"
      element={element}
      disableDrag
      dependencyId={dependencyId}
      {...attributes}
    >
      <UILayout>{children}</UILayout>
    </DraggableBlock>
  );
};
