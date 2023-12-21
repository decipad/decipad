import { ELEMENT_SUBMISSION_FORM, PlateComponent } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { BlockErrorBoundary } from '../BlockErrorBoundary';
import { DraggableBlock } from '../block-management/index';
import { SubmitForm as SubmitFormComponent } from '@decipad/ui';

export const SubmitForm: PlateComponent = (props) => {
  assertElementType(props.element, ELEMENT_SUBMISSION_FORM);
  console.log('SUBMISSION FORM');

  return (
    <BlockErrorBoundary element={props.element}>
      <SubmitFormComponent draggableBlock={DraggableBlock} {...props} />
    </BlockErrorBoundary>
  );
};
