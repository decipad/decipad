import { useEffect, useState } from 'react';
import {
  ELEMENT_CODE_LINE,
  ELEMENT_DISPLAY,
  ELEMENT_VARIABLE_DEF,
  PlateComponent,
  useTEditorRef,
  VariableDefinitionElement,
} from '@decipad/editor-types';
import { useIsEditorReadOnly, useResult } from '@decipad/react-contexts';
import { getNodeString } from '@udecode/plate';
import { DisplayWidgetDropdown, VariableEditor } from 'libs/ui/src/organisms';
import { parseStatement } from '@decipad/computer';
import { DraggableBlock } from '@decipad/editor-components';
import { useElementMutatorCallback } from '@decipad/editor-utils';

interface DropdownWidgetOptions {
  type: 'var' | 'calc';
  id: string;
  text: string;
}

export const Display: PlateComponent = ({ attributes, element, children }) => {
  if (element?.type !== ELEMENT_DISPLAY) {
    throw new Error(`Expression is meant to render expression elements`);
  }
  const [selectedId, setSelectedId] = useState(element.blockId);

  const editor = useTEditorRef();

  const changeBlockId = useElementMutatorCallback(editor, element, 'blockId');

  useEffect(() => {
    setSelectedId(element.blockId);
    changeBlockId(element.blockId);
  }, [element.blockId, changeBlockId]);

  const [openMenu, setOpenMenu] = useState(false);

  const res = useResult(selectedId);

  const codeLines = editor.children.filter((n) => n.type === ELEMENT_CODE_LINE);

  const variableDefs: Array<DropdownWidgetOptions> = editor.children
    .filter((n) => n.type === ELEMENT_VARIABLE_DEF)
    .filter((n): n is VariableDefinitionElement => n.variant !== 'display')
    .map((n) => ({
      type: 'var',
      id: n.id,
      text: n.children[0].children[0].text,
    }));

  const definedResults: Array<DropdownWidgetOptions> = [
    ...codeLines
      .map((n) => {
        const text = getNodeString(n);
        if (text.length === 0) return undefined;

        const computerParsed = parseStatement(text);

        if (computerParsed.error) return undefined;

        if (computerParsed.solution.type === 'assign') {
          return {
            type: 'var',
            id: n.id,
            text: computerParsed.solution.args[0].args[0],
          };
        }
        return {
          type: 'calc',
          id: n.id,
          text,
        };
      })
      .filter((n): n is DropdownWidgetOptions => n !== undefined),
    ...variableDefs,
  ];

  const selectedLine = definedResults.find((i) => i.id === selectedId);

  const readOnly = useIsEditorReadOnly();

  return (
    <div {...attributes} contentEditable={false} id={element.id}>
      <DraggableBlock blockKind="interactive" element={element}>
        <VariableEditor variant="display">
          <DisplayWidgetDropdown
            dropdownContent={definedResults}
            openMenu={openMenu}
            onChangeOpen={setOpenMenu}
            selectedId={selectedId}
            setSelectedId={setSelectedId}
            lineResult={res}
            result={selectedLine ? selectedLine.text : null}
            readOnly={readOnly}
          >
            {children}
          </DisplayWidgetDropdown>
        </VariableEditor>
      </DraggableBlock>
    </div>
  );
};
