import { Computer } from '@decipad/computer';
import { MyEditor } from '@decipad/editor-types';
import { TElement, isElement } from '@udecode/plate';
import { NodeEntry, Range } from 'slate';

type ElementWithId = TElement & { id: string };

export const decorateUserParseErrors =
  (computer: Computer) =>
  (_editor: MyEditor) =>
  ([node]: NodeEntry): Range[] | undefined => {
    if (isElement(node)) {
      const error = computer.getParseErrorForElement(
        (node as ElementWithId).id
      );
      if (error) {
        return [error];
      }
    }
    return undefined;
  };
