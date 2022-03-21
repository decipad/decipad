import { createOnKeyDownPluginFactory } from '@decipad/editor-plugins';
import { KeyboardHandler } from '@udecode/plate';

type OnSubmit = () => void;

const onKeyDown =
  (onSubmit: OnSubmit): KeyboardHandler =>
  () =>
  (event) => {
    event.stopPropagation();
    onSubmit();
  };

export const createOnSubmitPlugin = (
  onSubmit: OnSubmit
): ReturnType<typeof createOnKeyDownPluginFactory> =>
  createOnKeyDownPluginFactory({
    name: 'ON_SUBMIT_EXPRESSION_EDITOR_PLUGIN',
    plugin: onKeyDown(onSubmit),
  });
