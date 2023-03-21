import {
  ELEMENT_TIMELINE,
  ELEMENT_TIMELINE_CAPTION,
  ELEMENT_TIMELINE_TH,
  ELEMENT_TIMELINE_TR,
} from '@decipad/editor-types';
import { createPluginFactory } from '@udecode/plate';
import { createEventInterceptorPluginFactory } from '@decipad/editor-plugins';
import {
  Timeline,
  TimelineCaption,
  TimelineHeader,
  TimelineHeaderRow,
} from '../components';

export const createTimelinePlugin = createPluginFactory({
  key: ELEMENT_TIMELINE,
  isElement: true,
  component: Timeline,
  plugins: [
    {
      key: ELEMENT_TIMELINE_CAPTION,
      isElement: true,
      component: TimelineCaption,
    },
    {
      key: ELEMENT_TIMELINE_TR,
      isElement: true,
      isVoid: false,
      component: TimelineHeaderRow,
    },
    {
      key: ELEMENT_TIMELINE_TH,
      isElement: true,
      component: TimelineHeader,
    },
    createEventInterceptorPluginFactory({
      name: 'INTERCEPT_TIMELINE',
      elementTypes: [ELEMENT_TIMELINE],
      interceptor: () => true,
    })(),
  ],
});
