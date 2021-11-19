import { getLeafDeserializer } from '@udecode/plate-common';
import {
  PlatePlugin,
  Deserialize,
  getPlatePluginOptions,
  KeyboardHandler,
} from '@udecode/plate-core';
import isHotkey from 'is-hotkey';
import { getAndUpsertLiveDocMark } from './getAndUpsertLiveDocMark';
import { WithLiveDocOptions } from './interface';
import { ELEMENT_DECILIVEDOC } from './defaults';
import { renderLiveDocElement } from './renderLiveDocElement';

export { ELEMENT_DECILIVEDOC };

const pluginKey = '@decipad/live-doc';

const liveDocDeserialize: Deserialize = (editor) => {
  const options = getPlatePluginOptions(editor, pluginKey);

  return {
    leaf: getLeafDeserializer({
      type: options.type,
      rules: [{ attribute: 'data-deci-live-doc-var-name' }],
      ...options.deserialize,
    }),
  };
};

const liveDocMarkOnKeyDown =
  (options?: WithLiveDocOptions): KeyboardHandler =>
  (editor) =>
  (event) => {
    const { hotkey } = getPlatePluginOptions(editor, ELEMENT_DECILIVEDOC);

    if (!hotkey) return;

    if (isHotkey(hotkey, event)) {
      event.preventDefault();
      event.stopPropagation();

      getAndUpsertLiveDocMark(editor, options?.getVarName);
    }
  };

export const createLiveDocMarkPlugin = (
  options?: WithLiveDocOptions
): PlatePlugin => ({
  pluginKeys: pluginKey,
  renderElement: renderLiveDocElement,
  deserialize: liveDocDeserialize,
  onKeyDown: liveDocMarkOnKeyDown(options),
});
