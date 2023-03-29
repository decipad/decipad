import {
  createTPluginFactory,
  ELEMENT_LIVE_QUERY,
  ELEMENT_LIVE_QUERY_QUERY,
  ELEMENT_LIVE_QUERY_VARIABLE_NAME,
} from '@decipad/editor-types';
import { lazyElementComponent } from '../../utils/lazyElement';
import { LiveQueryVarName } from './components/LiveQueryVarName';
import { LiveQueryQuery } from './components/LiveQueryQuery';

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
  ],
});
