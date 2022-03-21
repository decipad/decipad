import { KeyboardHandler, PlatePlugin } from '@udecode/plate';

type OnSubmit = () => void;

const onKeyDown =
  (onSubmit: OnSubmit): KeyboardHandler =>
  () =>
  (event) => {
    if (event.code === 'Enter') {
      onSubmit();
      return true;
    }
    return false;
  };

export const createOnSubmitPlugin = (onSubmit: OnSubmit): PlatePlugin => ({
  key: 'ON_SUBMIT_EXPRESSION_EDITOR_PLUGIN',
  handlers: {
    onKeyDown: onKeyDown(onSubmit),
  },
});
