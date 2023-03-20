import { EmptyText, Text } from '.';
import {
  ELEMENT_TIMELINE,
  ELEMENT_TIMELINE_CAPTION,
  ELEMENT_TIMELINE_TH,
  ELEMENT_TIMELINE_TR,
} from './element-kinds';
import type { BaseElement } from '.';

export interface TimelineHeaderRowElement extends BaseElement {
  type: typeof ELEMENT_TIMELINE_TR;
  children: Array<TimelineHeaderElement>;
}

export interface TimelineHeaderElement extends BaseElement {
  type: typeof ELEMENT_TIMELINE_TH;
  sourceBlockId: string;
  children: [EmptyText];
}

export interface TimelineCaptionElement extends BaseElement {
  type: typeof ELEMENT_TIMELINE_CAPTION;
  children: [Text];
}

export interface TimelineElement extends BaseElement {
  type: typeof ELEMENT_TIMELINE;
  children: [TimelineCaptionElement, TimelineHeaderRowElement];
  color?: string;
  icon?: string;
}
