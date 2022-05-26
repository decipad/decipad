import { ELEMENT_IMAGE, LinkElement } from '@decipad/editor-types';
import {
  insertImageBelow,
  requireCollapsedSelection,
} from '@decipad/editor-utils';
import { AutoformatRule, wrapNodes } from '@udecode/plate';
import { allPass } from 'ramda';
import { BasePoint, Editor, Text, Transforms } from 'slate';
import { getTrailingImage } from '../../utils/image';
import { doesSelectionAllowTextStyling } from './doesSelectionAllowTextStyling';

const TRIGGER = ')';

const getTextBeforeCursorWithTrigger = (editor: Editor, cursor: BasePoint) => {
  return (
    Editor.string(editor, {
      anchor: { path: cursor.path, offset: 0 },
      focus: { path: cursor.path, offset: cursor.offset },
    }) + TRIGGER
  );
};

const doesTriggerCompleteImage = (editor: Editor) => {
  return (
    getTrailingImage(
      getTextBeforeCursorWithTrigger(editor, requireCollapsedSelection(editor))
    ) !== null
  );
};

const convertPrecedingTextWithTriggerToImage = (editor: Editor): void => {
  const cursor = requireCollapsedSelection(editor);
  const image = getTrailingImage(
    getTextBeforeCursorWithTrigger(editor, cursor)
  );

  if (image === null) {
    throw new Error(
      'Trigger does not complete a image given the preceding text. Check doesTriggerCompleteImage first.'
    );
  }

  let { path } = cursor;
  wrapNodes<Omit<LinkElement, 'id'>>(
    editor,
    {
      type: ELEMENT_IMAGE,
      url: image.url,
      children: [],
    },
    {
      at: {
        anchor: { path, offset: image.startOffset },
        focus: { path, offset: cursor.offset },
      },
      split: true,
      match: Text.isText,
    }
  );

  Transforms.delete(editor, { unit: 'character', distance: image.startOffset });
  insertImageBelow(editor, path, image.url, image.alt);
};

export const autoformatImages: AutoformatRule[] = [
  {
    mode: 'block',
    type: ELEMENT_IMAGE,
    triggerAtBlockStart: false,
    match: TRIGGER,
    query: allPass([doesSelectionAllowTextStyling, doesTriggerCompleteImage]),
    format: convertPrecedingTextWithTriggerToImage,
  },
];
