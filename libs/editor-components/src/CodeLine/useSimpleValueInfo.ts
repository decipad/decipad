import { useCallback, useMemo } from 'react';
import {
  Computer,
  AST,
  simpleValueToString,
  parseSimpleValueUnit,
  parseSimpleValue,
} from '@decipad/computer';
import {
  CodeLineV2Element,
  ELEMENT_SMART_REF,
  useTEditorRef,
} from '@decipad/editor-types';
import { isElementOfType } from '@decipad/editor-utils';
import { findNodePath, insertText } from '@udecode/plate';

export function useSimpleValueInfo(
  computer: Computer,
  element: CodeLineV2Element,
  sourceCode: string
) {
  const definedVariables = computer.getSetOfNamesDefined$.use();

  const editor = useTEditorRef();

  // What state are we in? Code line, input, or error?
  const hasSmartRefs = useMemo(
    () =>
      element.children[1].children.some((elm) =>
        isElementOfType(elm, ELEMENT_SMART_REF)
      ),
    [element.children]
  );

  const simpleValue = useMemo(
    () =>
      hasSmartRefs ? undefined : parseSimpleValue(sourceCode, definedVariables),
    [sourceCode, hasSmartRefs, definedVariables]
  );

  const onChangeUnit = useCallback(
    (unit: '%' | AST.Expression | undefined) => {
      if (!simpleValue) return;

      const newCode = simpleValueToString({
        ast: simpleValue.ast,
        unit: unit && parseSimpleValueUnit(unit, definedVariables),
      });
      const pathForChanging = findNodePath(editor, element);

      if (pathForChanging && newCode) {
        insertText(editor, newCode, { at: [...pathForChanging, 1, 0] });
      }
    },
    [simpleValue, definedVariables, element, editor]
  );

  return { editor /* (for tests) */, simpleValue, onChangeUnit };
}
