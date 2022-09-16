import { applyYjsEvents, translateYjsEvent } from './applyToSlate';
import applySlateOps from './applyToYjs';
import { SyncElement, SyncNode, SharedType } from './model';
import { withYjs, YjsEditor } from './plugin';
import { toSharedType, toSlateDoc, toSyncElement } from './utils';
import { getTarget } from './path';

export {
  SyncElement,
  SyncNode,
  withYjs,
  YjsEditor,
  toSharedType,
  toSlateDoc,
  toSyncElement,
  translateYjsEvent,
  applyYjsEvents,
  applySlateOps,
  getTarget,
};

export type { SharedType };
