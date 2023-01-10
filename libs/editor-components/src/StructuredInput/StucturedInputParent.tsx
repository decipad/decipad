import {
  ELEMENT_STRUCTURED_IN_PARENT,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { useComputer } from '@decipad/react-contexts';

export const StructuredInputParent: PlateComponent = ({
  attributes,
  element,
  children,
}) => {
  assertElementType(element, ELEMENT_STRUCTURED_IN_PARENT);
  const editor = useTEditorRef();
  const computer = useComputer();
  const sub = computer.results$.use();

  console.log(sub);
  console.log(editor.children);

  return (
    <div {...attributes} css={{ display: 'flex', flexDirection: 'column' }}>
      {children}
    </div>
  );
};
