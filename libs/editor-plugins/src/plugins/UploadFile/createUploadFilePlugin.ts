import {
  createTPluginFactory,
  ELEMENT_UPLOAD_FILE,
} from '@decipad/editor-types';
import { lazyElementComponent } from '../../utils/lazyElement';

const LazyUploadFile = lazyElementComponent(
  () => import(/* webpackChunkName: "editor-draw" */ './UploadFile')
);

export const createUploadFilePlugin = createTPluginFactory({
  key: ELEMENT_UPLOAD_FILE,
  isElement: true,
  isVoid: true,
  component: LazyUploadFile,
});
