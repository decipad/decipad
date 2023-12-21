import { SubmissionForm } from '@decipad/editor-components';
import {
  ELEMENT_SUBMISSION_FORM,
  createTPluginFactory,
} from '@decipad/editor-types';

export const createSubmitFormPlugin = createTPluginFactory({
  key: ELEMENT_SUBMISSION_FORM,
  isElement: true,
  isVoid: true,
  component: SubmissionForm,
});
