import {
  createTPluginFactory,
  ELEMENT_EXCALIDRAW,
} from '@decipad/editor-types';
import { lazyElementComponent } from '../../utils/lazyElement';

const LazyDraw = lazyElementComponent(
  () => import(/* webpackChunkName: "editor-draw" */ './Draw')
);

export const createDrawPlugin = createTPluginFactory({
  key: ELEMENT_EXCALIDRAW,
  isElement: true,
  isVoid: true,
  component: LazyDraw,
});
