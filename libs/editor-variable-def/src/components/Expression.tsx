import { molecules } from '@decipad/ui';
import { PlateComponent, ELEMENT_EXPRESSION } from '@decipad/editor-types';
import { Node } from 'slate';
import { useFocused } from '@decipad/editor-utils';
import { useEditorRef } from '@udecode/plate';

const DEFAULT_PLACEHOLDER = '1 km';

export const Expression: PlateComponent = ({
  attributes,
  element,
  children,
}) => {
  if (element?.type !== ELEMENT_EXPRESSION) {
    throw new Error(
      `Expression should be used to display only ${ELEMENT_EXPRESSION} elements`
    );
  }

  const editor = useEditorRef();
  const focused = useFocused(editor, element);

  return (
    <div {...attributes}>
      <molecules.Expression
        focused={focused}
        placeholder={Node.string(element) ? '' : DEFAULT_PLACEHOLDER}
      >
        {children}
      </molecules.Expression>
    </div>
  );
};
