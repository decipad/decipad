import { DragEvent, ClipboardEvent, KeyboardEvent } from "react"
import type { MyEditor, MyNodeEntry } from "./nodes"

export type EventInterceptor = (editor: MyEditor, target: MyNodeEntry, ev: InterceptableEvent, resolutions: EventInterceptorResolutions) => (boolean | void)

export interface EventInterceptorResolutions {
  moveSelectionToPreviousChildOrCancel: () => boolean
}

export type InterceptableEvent =
  | { type: 'paste', event: ClipboardEvent }
  | { type: 'drop', event: DragEvent }
  | { type: 'delete-text-start', event: KeyboardEvent }
  | { type: 'delete-text-end', event: KeyboardEvent }
  | { type: 'delete-block', event: KeyboardEvent }
