import { useEffect, useState } from 'react';
import {
  ELEMENT_CODE_LINE,
  ELEMENT_DISPLAY,
  PlateComponent,
} from '@decipad/editor-types';
import { useIsEditorReadOnly, useResult } from '@decipad/react-contexts';
import { getNodeString, useEditorRef } from '@udecode/plate';
import { DisplayWidgetDropdown } from 'libs/ui/src/organisms';
import { parseStatement } from '@decipad/computer';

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

  useEffect(() => {
    setSelectedId(element.blockId);
  }, [element.blockId]);

  const [openMenu, setOpenMenu] = useState(false);

  const res = useResult(selectedId);

  const editor = useEditorRef();
  const codeLines = editor.children.filter((n) => n.type === ELEMENT_CODE_LINE);
  const codeLinesText: Array<DropdownWidgetOptions> = codeLines
    .map((n) => {
      const text = getNodeString(n);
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
    .filter((n): n is DropdownWidgetOptions => n !== undefined);

  const selectedLine = codeLinesText.find((i) => i.id === selectedId);

  const readOnly = useIsEditorReadOnly();

  return (
    <div {...attributes} contentEditable={false}>
      <DisplayWidgetDropdown
        dropdownContent={codeLinesText}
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
    </div>
  );
};
