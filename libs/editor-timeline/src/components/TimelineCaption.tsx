import {
  ELEMENT_TIMELINE_CAPTION,
  PlateComponent,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { EditableTableCaption } from '@decipad/ui';
import { getNodeString } from '@udecode/plate';

export const TimelineCaption: PlateComponent = ({
  element,
  attributes,
  children,
}) => {
  const readOnly = useIsEditorReadOnly();

  assertElementType(element, ELEMENT_TIMELINE_CAPTION);

  return (
    <div {...attributes}>
      <EditableTableCaption
        readOnly={readOnly}
        empty={getNodeString(element.children[0]).length === 0}
        showToggleCollapsedButton={false}
        formulaEditor={false}
      >
        {children}
      </EditableTableCaption>
    </div>
  );
};
