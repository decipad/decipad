import { ELEMENT_TIMELINE_TR, PlateComponent } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { DataViewColumnHeaderRow as UIDataViewColumnHeaderRow } from '@decipad/ui';

export const TimelineHeaderRow: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  assertElementType(element, ELEMENT_TIMELINE_TR);

  return (
    <UIDataViewColumnHeaderRow attributes={attributes}>
      {children}
    </UIDataViewColumnHeaderRow>
  );
};
