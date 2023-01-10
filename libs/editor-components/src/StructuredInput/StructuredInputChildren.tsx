import {
  ELEMENT_STRUCTURED_IN_CHILD,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { findNodePath } from '@udecode/plate';

export const StructuredInputChildren: PlateComponent = ({
  attributes,
  element,
  children,
}) => {
  assertElementType(element, ELEMENT_STRUCTURED_IN_CHILD);
  const editor = useTEditorRef();

  const path = findNodePath(editor, element);
  if (!path) return null;

  return (
    <div
      {...attributes}
      id={element.id}
      css={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      {children}
    </div>
  );
};
