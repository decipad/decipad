import { ELEMENT_INPUT } from '@decipad/editor-types';
import { KeyboardHandler, PlatePlugin } from '@udecode/plate';

type OnSubmit = () => void;

const onKeyDown =
  (onSubmit: OnSubmit): KeyboardHandler =>
  () =>
  (event) => {
    if (event.code === 'Enter') {
      event.stopPropagation();
      // event.preventDefault();
      onSubmit();
      return true;
    }
    return false;
  };

export const createOnSubmitPlugin = (onSubmit: OnSubmit): PlatePlugin => ({
  key: 'ON_SUBMIT_EXPRESSION_EDITOR_PLUGIN',
  type: ELEMENT_INPUT,
  handlers: {
    onKeyDown: onKeyDown(onSubmit),
  },
});
