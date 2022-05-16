/* eslint-disable no-param-reassign */
import { markKinds, MyNodeEntry } from '@decipad/editor-types';
import { isText, TEditor, Value } from '@udecode/plate';
import { createNormalizerPluginFactory } from '../../pluginFactories';
import { normalizeExcessProperties } from '../../utils/normalize';

const normalizeTextPlugin =
  (editor: TEditor<Value>) => (entry: MyNodeEntry) => {
    const [node] = entry;

    if (isText(node)) {
      if (normalizeExcessProperties(editor, entry, Object.values(markKinds))) {
        return true;
      }
    }

    return false;
  };

export const createNormalizeTextPlugin = createNormalizerPluginFactory({
  name: 'NORMALIZE_TEXT_PLUGIN',
  plugin: normalizeTextPlugin,
});
