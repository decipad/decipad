import { getAnalytics } from '@decipad/client-events';
import type { Computer } from '@decipad/computer-interfaces';
import type {
  BlockElement,
  MyGenericEditor,
  ParagraphElement,
  RichText,
} from '@decipad/editor-types';
import { ELEMENT_PARAGRAPH } from '@decipad/editor-types';
import {
  createStructuredCodeLine,
  generateVarName,
  insertNodes,
} from '@decipad/editor-utils';
import type { EElement, Value } from '@udecode/plate-common';
import {
  getBlockAbove,
  getNodeString,
  isCollapsed,
  removeNodes,
  select,
  withoutNormalizing,
} from '@udecode/plate-common';
import { createOnKeyDownPluginFactory } from '@decipad/editor-plugin-factories';
import { UserInteraction } from '@decipad/react-contexts';
import { Subject } from 'rxjs';

const pluginName = 'AUTO_FORMAT_CODE_LINE_PLUGIN';

export const createAutoFormatCodeLinePlugin = <
  TV extends Value,
  TE extends MyGenericEditor<TV>
>(
  computer: Computer,
  interactions: Subject<UserInteraction> | undefined
) =>
  createOnKeyDownPluginFactory<TV, TE>({
    name: pluginName,
    plugin: (editor) => (event) => {
      // eslint-disable-next-line complexity
      const hasModifiers = event.ctrlKey || event.altKey || event.metaKey;

      if (hasModifiers || event.key !== '=') {
        return;
      }

      const entry = getBlockAbove<BlockElement>(editor);
      if (!entry) return;

      const { selection } = editor;
      if (!selection || !isCollapsed(selection)) {
        return;
      }

      const [node, paragraphPath] = entry;
      if (node.type !== ELEMENT_PARAGRAPH) {
        return;
      }

      // Because children.length is 1, we know know there is only a text child
      const paragraph = node as ParagraphElement & { children: [RichText] };

      const nodeText = `${getNodeString(paragraph)}=`;

      if (nodeText.trim() !== '=') {
        interactions?.next({
          type: 'inline-equal',
          blockId: paragraph.id!,
          path: paragraphPath,
          offset: editor.selection!.anchor.offset,
        });
        return;
      }

      event.preventDefault();

      getAnalytics().then((analytics) =>
        analytics?.track('convert paragraph to code line because =')
      );

      const autoVarName = computer.getAvailableIdentifier(generateVarName());
      const newCodeLine = createStructuredCodeLine({
        varName: autoVarName,
        code: '100$',
      }) as EElement<TV>;

      withoutNormalizing(editor, () => {
        removeNodes(editor, { at: paragraphPath });
        insertNodes(editor, [newCodeLine], { at: paragraphPath });
      });

      const codeTextPath = [...paragraphPath, 1];
      select(editor, codeTextPath);
    },
  });
