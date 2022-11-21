import { createTPluginFactory, ELEMENT_PLOT } from '@decipad/editor-types';
import {
  createEventInterceptorPluginFactory,
  defaultBlockInterceptor,
} from '@decipad/editor-plugins';
import { lazyElementComponent } from '../../utils/lazyElement';

const LazyPlot = lazyElementComponent(
  () => import(/* webpackChunkName: "editor-plot" */ './Plot')
);

export const createPlotPlugin = createTPluginFactory({
  key: ELEMENT_PLOT,
  isElement: true,
  component: LazyPlot,
  plugins: [
    createEventInterceptorPluginFactory({
      name: 'INTERCEPT_PLOT',
      interceptor: (editor, entry, event) => {
        if (entry[0].type !== ELEMENT_PLOT) {
          return;
        }

        return defaultBlockInterceptor(editor, entry, event);
      },
    })(),
  ],
});
