import { ELEMENT_SUBMISSION_FORM, PlateComponent } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { BlockErrorBoundary } from '../BlockErrorBoundary';
import { DraggableBlock } from '../block-management/index';
import { SubmitForm } from '@decipad/ui';

export const SubmissionForm: PlateComponent = (props) => {
  assertElementType(props.element, ELEMENT_SUBMISSION_FORM);
  console.log('SUBMISSION FORM');

  return (
    <BlockErrorBoundary element={props.element}>
      <SubmitForm draggableBlock={DraggableBlock} {...props} />
    </BlockErrorBoundary>
  );
};
