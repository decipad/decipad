import { ELEMENT_INPUT } from '@decipad/editor-types';
import { KeyboardHandler, PlatePlugin } from '@udecode/plate';

type OnLeaveCallback = () => void;

const onKeyDown =
  (onLeave: OnLeaveCallback): KeyboardHandler =>
  () =>
  (event) => {
    if (event.code === 'Enter') {
      event.stopPropagation();
      // event.preventDefault();
      onLeave();
      return true;
    }
    return false;
  };

export const createOnLeavePlugin = (
  onSubmit: OnLeaveCallback
): PlatePlugin => ({
  key: 'ON_LEAVE_EXPRESSION_EDITOR_PLUGIN',
  type: ELEMENT_INPUT,
  handlers: {
    onKeyDown: onKeyDown(onSubmit),
  },
});
