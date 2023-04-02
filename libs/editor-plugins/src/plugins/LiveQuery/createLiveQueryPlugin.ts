import {
  createTPluginFactory,
  ELEMENT_LIVE_QUERY,
  ELEMENT_LIVE_QUERY_QUERY,
  ELEMENT_LIVE_QUERY_VARIABLE_NAME,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { removeNodes } from '@udecode/plate';
import { lazyElementComponent } from '../../utils/lazyElement';
import { LiveQueryVarName } from './components/LiveQueryVarName';
import { LiveQueryQuery } from './components/LiveQueryQuery';
import { createNormalizerPlugin } from '../../pluginFactories';
import { createSoftBreakLiveQueryPluginFactory } from './createSoftBreakLiveQueryPluginFactory';

const LazyLiveQuery = lazyElementComponent(
  () =>
    import(/* webpackChunkName: "editor-live-query" */ './components/LiveQuery')
);

export const createLiveQueryPlugin = createTPluginFactory({
  key: ELEMENT_LIVE_QUERY,
  isElement: true,
  component: LazyLiveQuery,
  plugins: [
    {
      key: ELEMENT_LIVE_QUERY_VARIABLE_NAME,
      isElement: true,
      component: LiveQueryVarName,
    },
    {
      key: ELEMENT_LIVE_QUERY_QUERY,
      isElement: true,
      component: LiveQueryQuery,
    },
    createNormalizerPlugin({
      name: 'NORMALIZE_LIVE_QUERY_PLUGIN',
      elementType: ELEMENT_LIVE_QUERY,
      plugin:
        (editor) =>
        ([el, path]) => {
          assertElementType(el, ELEMENT_LIVE_QUERY);
          if (el.children.length > 2) {
            removeNodes(editor, { at: [...path, 2] });
            return true;
          }
          return false;
        },
    }),
    createSoftBreakLiveQueryPluginFactory(),
  ],
});
