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
      {...(path[1] === 2 ? { contentEditable: false } : attributes)}
      id={element.id}
      css={{
        display: 'flex',
        alignItems: 'center',
      }}
    >
      {children}
    </div>
  );
};
