import {
  createTPluginFactory,
  ELEMENT_LIVE_CONNECTION,
} from '@decipad/editor-types';
import { lazyElementComponent } from '../../utils/lazyElement';

const LazyLiveConnection = lazyElementComponent(
  () =>
    import(/* webpackChunkName: "editor-live-connection" */ './LiveConnection')
);

export const createLiveConnectionPlugin = createTPluginFactory({
  key: ELEMENT_LIVE_CONNECTION,
  isElement: true,
  component: LazyLiveConnection,
});
