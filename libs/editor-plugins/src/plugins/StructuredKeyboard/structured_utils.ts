import { CodeLineV2Element } from '@decipad/editor-types';

const utils = {
  getTextLength(element: CodeLineV2Element): number {
    let length = 0;
    for (const c of element.children[1].children) {
      // Is a smart ref
      if ('type' in c) {
        if (c.lastSeenVariableName) {
          length += c.lastSeenVariableName.length;
        } else {
          length += 1;
        }
      } else {
        length += c.text.length;
      }
    }
    return length;
  },
  getSelectionLength(
    element: CodeLineV2Element,
    cursorPath: number,
    offset: number
  ): number {
    let length = 0;
    let c: CodeLineV2Element['children'][1]['children'][number] | undefined;
    for (
      let i = 0;
      i < element.children[1].children.length && i <= cursorPath;
      i += 1
    ) {
      c = element.children[1].children[i];
      // Is a smart ref
      if ('type' in c) {
        if (c.lastSeenVariableName) {
          length += c.lastSeenVariableName.length;
        } else {
          // Hacky: The size of the smart ref makes it seem like it has 2 spaces.
          length += 2;
        }
      } else {
        length += c.text.length;
      }
    }

    if (c && !('type' in c)) {
      return length - (c.text.length - offset);
    }
    return length;
  },

  getTargetSelection(
    nextElement: CodeLineV2Element,
    offset: number
  ): [number, number] {
    let length = 0;
    let i = 0;
    let c: CodeLineV2Element['children'][1]['children'][number] | undefined;

    for (
      i = 0;
      i < nextElement.children[1].children.length && length < offset;
      i += 1
    ) {
      c = nextElement.children[1].children[i];
      if ('type' in c) {
        if (c.lastSeenVariableName) {
          length += c.lastSeenVariableName.length;
        } else {
          // Hacky: The size of the smart ref makes it seem like it has 2 spaces.
          length += 2;
        }
      } else {
        length += c.text.length;
      }
    }

    if (!c) return [0, 0];

    if (c && 'type' in c) {
      return [i - 1, 0];
    }

    return [i - 1, c.text.length - Math.max(length - offset, 0)];
  },
};

export default utils;
