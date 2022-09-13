import { useEffect, useState } from 'react';
import {
  ELEMENT_CODE_LINE,
  ELEMENT_DISPLAY,
  PlateComponent,
} from '@decipad/editor-types';
import {
  useComputer,
  useIsEditorReadOnly,
  useResult,
} from '@decipad/react-contexts';
import { getNodeString, useEditorRef } from '@udecode/plate';
import { CodeResult, DisplayWidgetDropdown } from 'libs/ui/src/organisms';
import { Refresh } from 'libs/ui/src/icons';
import { p18Regular } from '@decipad/ui';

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
  const computer = useComputer();

  const editor = useEditorRef();
  const codeLines = editor.children.filter((n) => n.type === ELEMENT_CODE_LINE);
  const codeLinesText: Array<DropdownWidgetOptions> = codeLines
    .map((n) => {
      const text = getNodeString(n);
      const computerParsed = computer.parseStatement(text);

      if (!computerParsed || computerParsed.error || !computerParsed.statement)
        return undefined;

      if (computerParsed.statement.type === 'assign') {
        return {
          type: 'var',
          id: n.id,
          text: computerParsed.statement.args[0].args[0],
        };
      }
      return {
        type: 'calc',
        id: n.id,
        text,
      };
    })
    .filter((n): n is DropdownWidgetOptions => n !== undefined);

  const lineResult = res?.result;
  const selectedLine = codeLinesText.find((i) => i.id === selectedId);

  const readOnly = useIsEditorReadOnly();

  return (
    <div {...attributes} contentEditable={false}>
      <div
        css={{
          display: 'flex',
          alignItems: 'center',
          gap: 4,
        }}
      >
        <div css={{ height: 20, width: 20 }}>
          <Refresh />
        </div>
        <span css={p18Regular}>
          {selectedLine ? `Result: ${selectedLine.text}` : 'Select an option'}
        </span>
      </div>
      <DisplayWidgetDropdown
        dropdownContent={codeLinesText}
        openMenu={openMenu}
        setOpenMenu={setOpenMenu}
        selectedId={selectedId}
        setSelectedId={setSelectedId}
        readOnly={readOnly}
      >
        <div css={{ display: 'flex', flexDirection: 'column' }}>
          {children}
          {lineResult && <CodeResult {...lineResult} variant="inline" />}
        </div>
      </DisplayWidgetDropdown>
    </div>
  );
};
