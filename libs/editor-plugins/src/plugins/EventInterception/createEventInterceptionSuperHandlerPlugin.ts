import { EventInterceptor, EventInterceptorResolutions, InterceptableEvent, MyEditor, MyElementEntry, MyPlatePlugin } from '@decipad/editor-types';
import { last } from '@decipad/utils';
import { getNode, isCollapsed, isEditor, isElement } from '@udecode/plate';
import { BaseEditor, Editor, Location, Path, Transforms } from 'slate';

/**
 * Prevents default slate/browser weird behavior through allowing to intercept events.
 * Interceptor functions are registered with `createEventInterceptorPluginFactory`
 * 
 * This plugin must be the first in the chain, because it has to be the first to see user events.
 */
export const createEventInterceptionSuperHandlerPlugin = (): MyPlatePlugin => {
  return {
    key: 'EVENT_INTERCEPTION_PLUGIN',
    handlers: {
      onPaste: editor => event => {
        bubbleCancelableEvent(
          editor,
          { type: 'paste', event },
          () => false
        );
      },
      onDrop: editor => event => {
        if (event.dataTransfer) {
          bubbleCancelableEvent(
            editor,
            { type: 'drop', event },
            () => false
          );
        }
      },
      onKeyDownCapture: editor => event => {
        const cursorPath = editor.selection && isCollapsed(editor.selection) && editor.selection.focus.path

        const leafNodeInCollapsedSelection = () => {
          const node = cursorPath &&
            getNode(editor, cursorPath)
          return node && !isEditor(node) && !isElement(node) && ('text' in node) && node
        }

        switch (event.key) {
          case 'Backspace': {
            // Handle problematic delete (at start of text node)

            if (leafNodeInCollapsedSelection() && editor.selection?.focus.offset === 0) {
              let wasHandled = true
              bubbleCancelableEvent(
                editor,
                { type: 'delete-text-start', event },
                () => {
                  wasHandled = false
                  return false
                }
              );

              if (!wasHandled) {
                // Didn't handle it locally!
                // What does the block *before* me think about this?

                const myTopLevelBlock = [cursorPath[0]]
                const prevBlock = Editor.previous(editor, {
                  at: myTopLevelBlock,
                })

                if (!prevBlock) {
                  return
                }

                bubbleCancelableEvent(
                  editor,
                  { type: 'delete-block', event },
                  () => false,
                  prevBlock[1]
                )
              }

              return
            }

            // TODO handle problematic delete of whole selection
            return
          }

          case 'Delete': {
            // Handle problematic delete (at end of text node)

            const leafNode = leafNodeInCollapsedSelection()
            const cursorAtEnd = leafNode && editor.selection?.focus.offset === leafNode.text.length

            if (cursorAtEnd) {
              let wasHandled = true
              bubbleCancelableEvent(
                editor,
                { type: 'delete-text-end', event },
                () => {
                  wasHandled = false
                  return false
                }
              );

              if (!wasHandled) {
                // Didn't handle it locally!
                // What does the block *before* me think about this?

                const myTopLevelBlock = [cursorPath[0]]
                const nextBlock = Editor.next(editor, {
                  at: myTopLevelBlock,
                })

                if (!nextBlock) {
                  return
                }

                bubbleCancelableEvent(
                  editor,
                  { type: 'delete-block', event },
                  () => false,
                  nextBlock[1]
                )
              }

              return
            }

            // TODO handle problematic delete of whole selection
            return
          }
        }
      }
    }
  }
}

function bubbleCancelableEvent(editor: MyEditor, interceptableEvent: InterceptableEvent, defaultResolution: EventInterceptor, bubbleAt?: Location) {
  const resolutions = (entry: MyElementEntry): EventInterceptorResolutions => ({
    moveSelectionToPreviousChildOrCancel: () => {
      const blockPath = [entry[1][0]]
      const prev = Editor.previous(editor)
      if (prev && Path.isDescendant(prev[1], blockPath)) {
        const endOfPrev = Editor.end(editor, prev[1])
        Transforms.select(editor, endOfPrev)
      }
      return false
    },
  });

  const elementsBubblePath = [...Editor.levels(editor as BaseEditor, {
    match: isElement,
    reverse: true,
    at: bubbleAt
  })] as MyElementEntry[]

  let didHandle = false
  for (const entry of elementsBubblePath) {
    const interceptionRet = editor.interceptEvent?.(
      editor,
      entry,
      interceptableEvent,
      resolutions(entry)
    );

    if (interceptionRet === false) {
      didHandle = true
      break; // stop bubbling
    }
  }

  const lastEntry = last(elementsBubblePath)

  const lastRet = lastEntry &&
    defaultResolution(
      editor,
      lastEntry,
      interceptableEvent,
      resolutions(lastEntry)
    )

  if (lastRet === false) {
    didHandle = true
  }

  // If nobody dealt with it, we prevent it
  if (!didHandle) {
    console.warn('EVENT_INTERCEPTION_PLUGIN did not handle an event', interceptableEvent);
  }

  interceptableEvent.event.preventDefault();
  interceptableEvent.event.stopPropagation();
}

