import {
  ELEMENT_TABLE,
  ELEMENT_TD,
  ELEMENT_TH,
  ELEMENT_TR,
  getNextIndex,
  getPreviousIndex,
  insertNodes,
  isCollapsed,
  isPointAtWordEnd,
  KeyboardHandler,
  matchesTriggerAndPattern,
  OnChange,
  PlatePlugin,
  SPEditor,
} from '@udecode/plate';
import { ComponentProps, useCallback, useMemo, useState } from 'react';
import { Range, Transforms } from 'slate';
import { SlashCommandsSelect } from '.';
import { Command, commands } from './commands';
import { insertBlock } from './utils/insertBlock';

export const useSlashCommandsPlugin = (): {
  plugin: PlatePlugin;
  getSlashCommandsProps: () => ComponentProps<typeof SlashCommandsSelect>;
  searchValue: string;
} => {
  const [targetRange, setTargetRange] = useState<Range | null>(null);
  const [valueIndex, setValueIndex] = useState(0);
  const [search, setSearch] = useState('');

  const values = useMemo(
    () =>
      commands
        .filter(
          (c) =>
            c.name.toLowerCase().includes(search.toLowerCase()) ||
            c.type.toLowerCase().includes(search.toLowerCase())
        )
        .slice(0, 5),
    [search]
  );

  const onAddBlock = useCallback(
    (editor: SPEditor, data: Command) => {
      if (targetRange !== null) {
        Transforms.select(editor, targetRange);
        if (data.type === ELEMENT_TABLE) {
          const tableElement = {
            type: ELEMENT_TABLE,
            children: [
              {
                type: ELEMENT_TR,
                attributes: { isHeader: true },
                children: [
                  {
                    type: ELEMENT_TH,
                    attributes: { colspan: 2, title: true },
                    children: [{ text: 'Table title' }],
                  },
                ],
              },
              {
                type: ELEMENT_TR,
                attributes: { isColumnNames: true },
                children: [
                  {
                    type: ELEMENT_TH,
                    attributes: { colspan: '1' },
                    children: [{ text: 'First Name' }],
                  },
                  {
                    type: ELEMENT_TH,
                    attributes: { colspan: '1' },
                    children: [{ text: 'Last Name' }],
                  },
                ],
              },
              {
                type: ELEMENT_TR,
                children: [
                  {
                    type: ELEMENT_TD,
                    attributes: { colspan: '1' },
                    children: [{ text: '' }],
                  },
                  {
                    type: ELEMENT_TD,
                    attributes: { colspan: '1' },
                    children: [{ text: '' }],
                  },
                ],
              },
              {
                type: ELEMENT_TR,
                children: [
                  {
                    type: ELEMENT_TD,
                    attributes: { colspan: '1' },
                    children: [{ text: '' }],
                  },
                  {
                    type: ELEMENT_TD,
                    attributes: { colspan: '1' },
                    children: [{ text: '' }],
                  },
                ],
              },
              {
                type: ELEMENT_TR,
                children: [
                  {
                    type: ELEMENT_TD,
                    attributes: { colspan: '1' },
                    children: [{ text: '' }],
                  },
                  {
                    type: ELEMENT_TD,
                    attributes: { colspan: '1' },
                    children: [{ text: '' }],
                  },
                ],
              },
            ],
          };
          insertNodes(editor, tableElement, { at: targetRange, select: true });
        } else {
          insertBlock(editor, targetRange, { pluginKey: data.type });
        }
      }
    },
    [targetRange]
  );

  const onKeyDownSlashCommands: KeyboardHandler = useCallback(
    (editor) => (e) => {
      if (targetRange) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          return setValueIndex(getNextIndex(valueIndex, values.length - 1));
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          return setValueIndex(getPreviousIndex(valueIndex, values.length - 1));
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          return setTargetRange(null);
        }

        if (['Tab', 'Enter'].includes(e.key)) {
          e.preventDefault();
          const value = values[valueIndex];
          if (value) {
            onAddBlock(editor, value);
          }
          return false;
        }
      }
      return undefined;
    },
    [targetRange, valueIndex, values, onAddBlock]
  );

  const onChangeSlashCommands: OnChange = useCallback(
    (editor) => () => {
      const { selection } = editor;

      if (selection && isCollapsed(selection)) {
        const cursor = Range.start(selection);

        const { range, match: beforeMatch } = matchesTriggerAndPattern(editor, {
          at: cursor,
          trigger: '/',
          pattern: '\\S*',
        });

        if (beforeMatch && isPointAtWordEnd(editor, { at: cursor })) {
          setTargetRange(range as Range);
          const [, word] = beforeMatch;
          setSearch(word);
          setValueIndex(0);
          return;
        }

        setTargetRange(null);
      }
    },
    [setTargetRange, setSearch, setValueIndex]
  );

  return {
    plugin: useMemo(
      () => ({
        onChange: onChangeSlashCommands,
        onKeyDown: onKeyDownSlashCommands,
      }),
      [onChangeSlashCommands, onKeyDownSlashCommands]
    ),

    getSlashCommandsProps: useCallback(
      () => ({
        at: targetRange,
        valueIndex,
        setValueIndex,
        options: values,
        onClickSlashCommands: onAddBlock,
      }),
      [onAddBlock, targetRange, valueIndex, values]
    ),
    searchValue: search,
  };
};
