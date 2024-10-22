import { useComputer } from '@decipad/editor-hooks';
import type { SmartRefElement } from '@decipad/editor-types';
import {
  ELEMENT_CODE_LINE,
  ELEMENT_SMART_REF,
  useMyEditorRef,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { SerializedType } from '@decipad/language-interfaces';
import { ResultIcon, SelectItems } from '@decipad/ui';
import { getNodeString } from '@udecode/plate-common';
import { useMemo, useCallback } from 'react';

interface SourceResult {
  sourceCode: string;
  blockId: string;
  blockType?: SerializedType;
}

const debounceNamesDefinedMs = 500;

export interface UseResultsOptions {
  // Results from computer are NOT calculated until the menu is actually open.
  // Saving a lot of CPU when the editor is re-rendering when the user is busy
  // doing other work.
  enabled: boolean;
  filterType: (serializedType: SerializedType) => boolean;
}

export const useResults = (options: UseResultsOptions) => {
  const unnamedResults = useUnnamedResults(options);

  // Decilang codelines do not need to have a name defining them.
  // But we still want to add them.
  const namesDefined = useNamesDefined(options);

  return useMemo(
    (): SelectItems[] => [
      ...namesDefined,
      ...unnamedResults.map((r, i) => ({
        index: i + namesDefined.length,
        item: r.sourceCode,
        blockId: r.blockId,
        blockType: r.blockType,
        group: 'Calculations',
        icon: <ResultIcon kind={r.blockType?.kind ?? 'number'} />,
      })),
    ],
    [namesDefined, unnamedResults]
  );
};

const useUnnamedResults = ({ filterType }: UseResultsOptions) => {
  const computer = useComputer();
  const editor = useMyEditorRef();

  // Decilang codelines do not need to have a name defining them.
  // But we still want to add them.
  const resultsWithNoName = editor.children
    .filter((n) => n.type === ELEMENT_CODE_LINE)
    .filter((n) => !computer.getSymbolDefinedInBlock(n.id ?? ''))
    .map((n) => {
      const result = computer.getBlockIdResult$.get(n.id);
      return [n, result] as const;
    })
    .filter(([n, result]) => {
      assertElementType(n, ELEMENT_CODE_LINE);
      const type = result?.result?.type;
      return type && filterType(type) && result?.type !== 'identified-error';
    })
    .map(([codeline, result]): SourceResult | undefined => {
      assertElementType(codeline, ELEMENT_CODE_LINE);
      let text = '';
      for (const c of codeline.children) {
        if ((c as SmartRefElement)?.type === 'smart-ref') {
          assertElementType(c, ELEMENT_SMART_REF);
          const varName = computer.getSymbolDefinedInBlock(c.blockId);
          if (!varName) return undefined;
          text += varName;
        }
        text += getNodeString(c);
      }
      return {
        sourceCode: text,
        blockId: codeline.id ?? '',
        blockType: result?.result?.type,
      };
    })
    .filter((n): n is SourceResult => n !== undefined);

  return resultsWithNoName;
};

const useNamesDefined = ({ enabled, filterType }: UseResultsOptions) => {
  const computer = useComputer();

  return computer.getNamesDefined$
    .useWithSelectorDebounced(
      debounceNamesDefinedMs,
      useCallback(
        (names) =>
          Object.values(names).map((name, i): SelectItems | undefined => {
            if (!enabled) return undefined;
            const { kind, serializedType } = name;
            if (
              !(filterType(serializedType) || kind === 'type-error') ||
              name.autocompleteGroup !== 'variable'
            ) {
              return undefined;
            }
            return {
              index: i,
              item: name.name,
              blockId: name.blockId || '',
              group: 'Variables',
              blockType: serializedType,
            };
          }),
        [enabled, filterType]
      )
    )
    .filter((n): n is SelectItems => n !== undefined)
    .map((name) => ({
      ...name,
      icon: <ResultIcon kind={name.blockType?.kind ?? 'number'} />,
    }));
};
